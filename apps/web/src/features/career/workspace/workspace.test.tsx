import type { SavedItem } from "../hooks";
import type { WorkspaceTabProps } from "./shell";
// @vitest-environment happy-dom
import type { Application } from "@/features/applications/types";
import type { ReactNode } from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test";
import { i18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { offerTermsSchema, EMPTY_WORKSPACE } from "@zhiye/schema/career";
import { useDebouncedSave } from "../hooks";
import { pendingCommits } from "../pending-commits";
import { DebriefTab } from "./debrief";
import { PractiseTab, StoryPractice } from "./practise";
import { SavedTab } from "./saved";
import { setAccountScope } from "@/libs/auth/account-scope";

const api = vi.hoisted(() => ({
	data: {} as Record<string, unknown>,
	reviewPacket: vi.fn(),
	updateOffer: vi.fn(),
	exportPacket: vi.fn(),
	save: vi.fn(),
	note: vi.fn(),
	ai: true,
	submit: vi.fn(),
	generate: vi.fn(),
	apply: vi.fn(),
	logReply: vi.fn(),
	invalidate: vi.fn(),
	speak: vi.fn(),
	userId: "workspace-user",
	stories: [] as unknown[],
	knowledgeError: false,
	retryKnowledge: vi.fn(),
}));
vi.mock("@/libs/orpc/client", () => {
	const endpoint = (name: string, mutation = vi.fn()) => ({
		key: () => [name],
		queryKey: () => [name],
		queryOptions: () => ({ queryKey: [name], queryFn: async () => api.data[name], staleTime: Infinity }),
		mutationKey: () => [name],
		mutationOptions: () => ({ mutationFn: mutation }),
	});
	return {
		orpc: {
			documents: { list: endpoint("documents"), linkApplication: endpoint("linkApplication") },
			applications: {
				getById: endpoint("application"),
				listSummary: endpoint("applications"),
				list: endpoint("applications"),
				update: endpoint("updateApplication"),
				addNote: endpoint("addNote", api.note),
				logReply: endpoint("logReply", api.logReply),
				lanes: { get: endpoint("lanes") },
			},
			career: {
				answers: {
					list: endpoint("reviewedAnswers"),
					save: endpoint("saveAnswer"),
					reuse: endpoint("reuseAnswer"),
					delete: endpoint("deleteAnswer"),
				},
				stories: endpoint("stories"),
				workspace: endpoint("workspace"),
				savedItems: endpoint("savedItems"),
				profile: endpoint("profile"),
				createOffer: endpoint("createOffer"),
				updateOffer: endpoint("updateOffer"),
				schedules: endpoint("schedules"),
				facts: endpoint("facts"),
				saveWorkspace: endpoint("saveWorkspace", api.save),
				submitApplication: endpoint("submit", api.submit),
				applyReply: endpoint("applyReply", api.apply),
				undoReply: endpoint("undoReply"),
				generate: endpoint("generate", api.generate),
				deleteSavedItem: endpoint("delete"),
				saveFact: endpoint("saveFact"),
			},
		},
		client: {
			career: { updateOffer: api.updateOffer, generate: api.generate, voice: { speak: api.speak } },
			applications: { logReply: api.logReply, packet: { review: api.reviewPacket, export: api.exportPacket } },
		},
	};
});
vi.mock("@tanstack/react-router", () => ({
	useNavigate: () => vi.fn(),
	useRouter: () => ({ state: { location: { pathname: "/messages" } } }),
	useSearch: () => ({}),
	useRouteContext: () => ({ session: { user: { id: api.userId, timezone: "UTC" } } }),
	Link: ({ children }: { children: ReactNode }) => <a href="#test-link">{children}</a>,
}));
vi.mock("@/features/settings/integrations/hooks/use-has-usable-ai-provider", () => ({
	useHasUsableAiProvider: () => ({
		usableProviders: api.ai ? [{ id: "voice-provider", provider: "openai", label: "Test AI" }] : [],
		isLoading: false,
	}),
}));
vi.mock("@/features/applications/use-application-actions", async (importOriginal) => ({
	...(await importOriginal<typeof import("@/features/applications/use-application-actions")>()),
	useInvalidateApplications: () => api.invalidate,
}));
vi.mock("../coach-thread", () => ({
	useCoachKnowledge: () => ({
		stories: api.stories,
		allStories: api.stories,
		loaded: !api.knowledgeError,
		isError: api.knowledgeError,
		retry: api.retryKnowledge,
	}),
}));
vi.mock("../shared", async (importOriginal) => ({
	...(await importOriginal<typeof import("../shared")>()),
	CollapseRow: ({ children }: { children: ReactNode }) => <div>{children}</div>,
	Swap: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock("@zhiye/ui/components/toast", () => ({ toast: { add: vi.fn(), close: vi.fn() } }));
// The library's own review flow is proven in answer-library.test.tsx; here it only hands back a reviewed answer.
vi.mock("./answer-library", () => ({
	AnswerLibrary: ({
		current,
		onUse,
	}: {
		current?: { id: string };
		onUse: (value: { question: string; answer: string; factIds: string[] }) => void;
	}) => (
		<button
			type="button"
			onClick={() => onUse({ question: "Describe your project", answer: "Reviewed answer", factIds: [] })}
		>
			Use a saved answer for {current?.id ?? "a new question"}
		</button>
	),
}));

const application: Application = {
	id: "workspace-application",
	company: "Harbor",
	role: "Engineer",
	status: "saved",
	closedReason: null,
	sentResumeVersionId: null,
	sentCheckScore: null,
	requirements: [],
	location: null,
	salary: null,
	source: null,
	sourceUrl: null,
	notes: null,
	tags: [],
	contacts: [],
	activity: [],
	appliedAt: new Date("2026-10-08T12:00:00Z"),
	createdAt: new Date("2026-10-08T12:00:00Z"),
	replyVersion: "review-token",
	updatedAt: new Date("2026-10-08T12:00:00Z"),
	resumeId: null,
	jobDescription: null,
	postingSource: null,
	postingFileUrl: null,
	postingFileName: null,
	matchScore: null,
	aiMetadata: null,
	resumeFileUrl: null,
	resumeFileName: null,
	followUpAt: null,
	followUpNote: null,
};
const props: WorkspaceTabProps = {
	application,
	version: undefined,
	interview: undefined,
	speak: false,
	now: new Date("2026-10-08T12:00:00Z"),
	go: vi.fn(),
};
const item = (id: string, data: SavedItem["data"]): SavedItem =>
	({
		id,
		applicationId: application.id,
		interviewId: null,
		title: id,
		data,
		evidence: { factIds: [], storyIds: [] },
		userId: "workspace-user",
		replyVersion: "review-token",
		updatedAt: new Date("2026-10-08T12:00:00Z"),
		jobId: null,
		inputVersion: "input-version",
		application: { company: "Harbor", role: "Engineer" },
		outdated: false,
		createdAt: new Date("2026-10-08T12:00:00Z"),
	}) as SavedItem;
const briefing = () =>
	item("Interview briefing", {
		kind: "briefing",
		headline: "Harbor engineering round",
		summary: "A short round about the payments work.",
		plan: [],
		questions: [],
		focus: "The payments rewrite",
		opening: "I build payment systems.",
		stories: [],
		honesty: "No on-call evidence yet.",
		storyIds: [],
		missingStory: null,
		practiceQuestions: ["Walk me through the payments rewrite."],
	});
const debrief = () =>
	item("Saved debrief", {
		kind: "debrief",
		round: "Earlier round",
		question: "Describe your contribution",
		answer: "I measured the change.",
		landed: "mixed",
		title: "Review your evidence",
		verdicts: [{ tag: "supported", text: "Supported by fact-123" }],
		nextRound: "SQL depth matters",
		priority: "Google Cloud example",
		remember: "Team values SQL depth",
		plan: [{ day: "fri", minutes: 15, task: "Practise explaining the result" }],
	});
function deferred<T>() {
	let resolve: (value: T) => void = () => {};
	const promise = new Promise<T>((accept) => {
		resolve = accept;
	});
	return { promise, resolve };
}
const clients: QueryClient[] = [];
function mount(children: ReactNode) {
	const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
	clients.push(queryClient);
	for (const [key, value] of Object.entries(api.data)) queryClient.setQueryData([key], value);
	const wrapper = ({ children }: { children: ReactNode }) => (
		<QueryClientProvider client={queryClient}>
			<I18nProvider i18n={i18n}>{children}</I18nProvider>
		</QueryClientProvider>
	);
	return { ...render(children, { wrapper }), queryClient };
}
beforeEach(() => {
	vi.clearAllMocks();
	api.ai = true;
	api.data = {
		stories: [],
		lanes: [],
		workspace: structuredClone(EMPTY_WORKSPACE),
		savedItems: [],
		facts: [],
		documents: [],
		reviewedAnswers: [],
	};
	api.userId = "workspace-user";
	api.stories = [];
	api.knowledgeError = false;
	api.save.mockResolvedValue(EMPTY_WORKSPACE);
	api.submit.mockResolvedValue(undefined);
	api.logReply.mockReset().mockResolvedValue(undefined);
	setAccountScope("workspace-user");
	sessionStorage.clear();
	localStorage.clear();
	i18n.loadAndActivate({ locale: "en-US", messages: {} });
});
afterEach(() => {
	pendingCommits.clear();
	cleanup();
	clients.splice(0).forEach((client) => client.clear());
	vi.useRealTimers();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

it("does not automatically retry rejected text after rollback, but allows explicit retry", async () => {
	vi.useFakeTimers();
	const save = vi.fn();
	function Editor({ saved }: { saved: string }) {
		const flush = useDebouncedSave("Draft", saved, save);
		return <button onClick={() => flush(true)}>Retry</button>;
	}
	const view = mount(<Editor saved="Original" />);
	await act(async () => {
		await vi.advanceTimersByTimeAsync(2000);
	});
	expect(save).toHaveBeenCalledTimes(1);
	view.rerender(<Editor saved="Draft" />);
	view.rerender(<Editor saved="Original" />);
	await act(async () => {
		await vi.advanceTimersByTimeAsync(10000);
	});
	expect(save).toHaveBeenCalledTimes(1);
	fireEvent.click(screen.getByRole("button", { name: "Retry" }));
	expect(save).toHaveBeenCalledTimes(2);
});

it("retains the practice answer after leaving, without exposing it to another signed-in account", () => {
	api.data.savedItems = [briefing()];
	const first = mount(<PractiseTab {...props} />);
	fireEvent.change(screen.getByRole("textbox", { name: "Your answer" }), {
		target: { value: "My unrehearsed explanation" },
	});
	first.unmount();
	api.data.savedItems = [briefing()];
	const next = mount(<PractiseTab {...props} />);
	expect(screen.getByRole("textbox", { name: "Your answer" })).toHaveValue("My unrehearsed explanation");
	api.userId = "another-user";
	next.rerender(<PractiseTab {...props} />);
	expect(screen.getByRole("textbox", { name: "Your answer" })).toHaveValue("");
});

it("sends the selected story with feedback and offers recovery if Knowledge cannot load", async () => {
	api.stories = [{ id: "story-1", data: { title: "Payments migration" } }];
	api.generate.mockResolvedValueOnce({ item: null });
	const view = mount(<PractiseTab {...props} story="story-1" />);
	expect(screen.getByRole("heading", { name: /Tell me about “Payments migration”/ })).toBeTruthy();
	fireEvent.change(screen.getByRole("textbox", { name: "Your answer" }), {
		target: { value: "I led the payments migration and reduced failed payments." },
	});
	fireEvent.click(screen.getByRole("button", { name: "Get feedback" }));
	await waitFor(() =>
		expect(api.generate.mock.calls[0]?.[0]).toEqual({
			applicationId: application.id,
			locale: "en-US",
			task: {
				task: "practice",
				interviewId: null,
				storyId: "story-1",
				question: "Tell me about “Payments migration”. What was your part, what did you do, and what changed?",
				origin: "simulated",
				mode: "typed",
				answer: "I led the payments migration and reduced failed payments.",
			},
		}),
	);
	api.knowledgeError = true;
	view.rerender(<PractiseTab {...props} story="story-1" />);
	expect(screen.getByRole("alert")).toHaveTextContent("Your story couldn't be loaded");
	expect(screen.queryByRole("button", { name: "Get feedback" })).toBeNull();
	fireEvent.click(screen.getByRole("button", { name: "Try again" }));
	expect(api.retryKnowledge).toHaveBeenCalledOnce();
	api.knowledgeError = false;
	api.stories = [];
	view.rerender(<PractiseTab {...props} story="story-1" />);
	expect(screen.getByRole("alert")).toHaveTextContent("This story is unavailable or uses facts that are switched off.");
	expect(screen.queryByRole("button", { name: "Get feedback" })).toBeNull();
	expect(api.generate).toHaveBeenCalledOnce();
});

it("opens a saved practice attempt read-only without offering another feedback submission", () => {
	api.stories = [{ id: "story-1", data: { title: "Payments migration" } }];
	const attempt = item("Saved attempt", {
		kind: "practice",
		question: "Tell me about a migration you led.",
		origin: "simulated",
		mode: "typed",
		answer: "I led the payments migration and reduced failed payments.",
		title: "Your contribution is clear",
		works: "You explain your role.",
		strengthen: "Explain how you measured the change.",
		opening: "I led a payments migration.",
		note: "Contribution clear",
	});
	mount(<PractiseTab {...props} version={attempt} story="story-1" />);
	expect(screen.getByRole("heading", { name: "Tell me about a migration you led." })).toBeTruthy();
	expect(screen.getByText("I led the payments migration and reduced failed payments.")).toBeTruthy();
	expect(screen.queryByRole("textbox", { name: "Your answer" })).toBeNull();
	expect(screen.queryByRole("button", { name: "Get feedback" })).toBeNull();
	expect(api.generate).not.toHaveBeenCalled();
});

it("keeps one editable Debrief form after returning from a read-only saved review", () => {
	const review = debrief();
	review.evidence.factIds = ["fact-123"];
	api.data.savedItems = [review];
	const view = mount(<DebriefTab {...props} version={review} />);
	expect(screen.getByText("Earlier round")).toBeTruthy();
	const archivedTask = screen.getByRole("checkbox", { name: /Practise explaining the result/ });
	expect(archivedTask).toHaveAttribute("aria-disabled", "true");
	fireEvent.click(archivedTask);
	expect(api.save).not.toHaveBeenCalled();
	expect(screen.queryByRole("button", { name: "Remember" })).toBeNull();
	expect(screen.queryByText(/fact-123/)).toBeNull();
	expect(screen.getByText("SQL depth matters")).toBeTruthy();
	expect(screen.getByText("Google Cloud example")).toBeTruthy();
	view.rerender(<DebriefTab {...props} />);
	expect(screen.getAllByRole("textbox", { name: "What did they ask?" })).toHaveLength(1);
	expect(screen.getByRole("textbox", { name: "What did they ask?" })).not.toHaveAttribute("readonly");
	expect(screen.getAllByRole("button", { name: "Review again" })).toHaveLength(1);
});

it("does not play a delayed spoken question after leaving Practise", async () => {
	const speech = deferred<{ audio: string; mediaType: string }>();
	api.speak.mockReturnValue(speech.promise);
	const createAudio = vi.fn();
	vi.stubGlobal("Audio", createAudio);
	api.data.savedItems = [briefing()];
	const view = mount(<PractiseTab {...props} />);
	fireEvent.click(screen.getByRole("button", { name: "Hear it" }));
	await waitFor(() => expect(api.speak).toHaveBeenCalledOnce());
	view.unmount();
	await act(async () => speech.resolve({ audio: "YQ==", mediaType: "audio/mpeg" }));
	expect(createAudio).not.toHaveBeenCalled();
});

it("stops question playback and releases its audio when leaving Practise", async () => {
	api.speak.mockResolvedValue({ audio: "YQ==", mediaType: "audio/mpeg" });
	const pause = vi.fn();
	const play = vi.fn().mockResolvedValue(undefined);
	vi.stubGlobal(
		"Audio",
		class {
			pause = pause;
			play = play;
			addEventListener = vi.fn();
			removeEventListener = vi.fn();
		},
	);
	const create = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:question");
	const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
	api.data.savedItems = [briefing()];
	const view = mount(<PractiseTab {...props} />);
	fireEvent.click(screen.getByRole("button", { name: "Hear it" }));
	await waitFor(() => expect(play).toHaveBeenCalledOnce());
	expect(create).toHaveBeenCalledOnce();
	view.unmount();
	expect(pause).toHaveBeenCalledOnce();
	expect(revoke).toHaveBeenCalledWith("blob:question");
});

it("keeps Saved offer provenance neutral", async () => {
	api.data.savedItems = [
		item("Written offer", {
			kind: "offer",
			...offerTermsSchema.parse({ currency: "EUR", period: "year", base: 95000, variable: null }),
		}),
	];
	mount(<SavedTab {...props} />);
	expect(
		await screen.findByText("What you saved while working on Harbor. Each opens read-only in the place that made it."),
	).toBeTruthy();
	expect(screen.queryByText(/coach wrote/)).toBeNull();
	expect(screen.queryByText(/used the message/)).toBeNull();
	expect(screen.getByRole("link", { name: "Open in Offers" })).toBeTruthy();
});

it("keeps approved practice generation running when its tab unmounts", async () => {
	const pending = deferred<{ item: null }>();
	api.generate.mockReturnValueOnce(pending.promise);
	api.data.savedItems = [briefing()];
	const view = mount(<PractiseTab {...props} />);
	fireEvent.change(screen.getByRole("textbox", { name: "Your answer" }), {
		target: { value: "I coordinated the fictional recovery." },
	});
	fireEvent.click(screen.getByRole("button", { name: "Get feedback" }));
	await waitFor(() => expect(api.generate).toHaveBeenCalledTimes(1));
	const signal = api.generate.mock.calls[0]?.[1]?.signal as AbortSignal;
	expect(signal).toBeDefined();
	view.unmount();
	expect(signal.aborted).toBe(false);
	await act(async () => pending.resolve({ item: null }));
});

// J2-18: a bulk move chosen while a message's stage change is on its way starts from the stage that change saved.
// A recovered draft pauses autosave until the user chooses; using a reviewed answer is that choice.
it("saves a manual debrief to application notes without AI and keeps its draft", async () => {
	api.ai = false;
	api.note.mockResolvedValue({});
	mount(<DebriefTab {...props} />);
	fireEvent.change(screen.getByRole("textbox", { name: "What did they ask?" }), {
		target: { value: "What was your role?" },
	});
	fireEvent.change(screen.getByRole("textbox", { name: "What did you say, as close as you remember?" }), {
		target: { value: "I built the migration plan." },
	});
	fireEvent.click(screen.getByRole("button", { name: "Went well" }));
	expect(screen.queryByRole("button", { name: "Review my answer" })).toBeNull();
	fireEvent.click(screen.getByRole("button", { name: "Save to notes" }));
	await waitFor(() =>
		expect(api.note).toHaveBeenCalledWith(
			{ id: application.id, text: "What was your role?\n\nI built the migration plan.\n\nWent well" },
			expect.anything(),
		),
	);
	expect(api.generate).not.toHaveBeenCalled();
	expect(screen.getByRole("textbox", { name: "What did they ask?" })).toHaveValue("What was your role?");
});

it("opens a saved Fit summary once without adding a second counts sentence", () => {
	const summary = "6 supported, 1 partly supported, 3 with no evidence yet. Strong on design systems.";
	api.data.savedItems = [
		item("Fit result", { kind: "fit", headline: "Fit check", summary, requirements: [], checks: [], ask: null }),
	];
	mount(<SavedTab {...props} />);
	fireEvent.click(screen.getByRole("button", { name: "Fit result" }));
	expect(screen.getByText(summary)).toBeVisible();
	expect(screen.queryByText(/0 supported/)).not.toBeInTheDocument();
});

it("starts practice without an application on the empty state, since questions come from a briefing", () => {
	mount(<StoryPractice storyId="story-1" />);
	expect(screen.getByRole("heading", { name: "Practice without an application" })).toBeVisible();
	expect(screen.getByText("No questions for this round yet")).toBeVisible();
	expect(screen.getByRole("button", { name: "Practice this story" })).toBeEnabled();
	// Without an application there is no interview to brief, so nothing offers to generate questions.
	expect(screen.queryByRole("button", { name: "Generate questions" })).toBeNull();
});
