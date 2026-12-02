import type { CareerProfileData } from "@zhiye/schema/career";
// @vitest-environment happy-dom
import type { ReactNode } from "react";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test";
import { i18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({
	data: {} as Record<string, unknown>,
	fail: new Set<string>(),
	read: vi.fn(),
	saveProfile: vi.fn(),
	saveStory: vi.fn(),
	saveFact: vi.fn(),
	correctFact: vi.fn(),
	proposeResumeFacts: vi.fn(),
	saveResumeFacts: vi.fn(),
	userId: "knowledge-test-user",
	navigate: vi.fn(),
	moveWithUndo: vi.fn(),
}));
vi.mock("@/libs/orpc/client", () => {
	const endpoint = (name: string) => ({
		key: () => [name],
		queryKey: () => [name],
		queryOptions: () => ({
			queryKey: [name],
			queryFn: async () => {
				api.read(name);
				if (api.fail.has(name)) throw new Error("Offline");
				return api.data[name] ?? (name === "providers" || name === "documents" ? [] : undefined);
			},
			retry: false,
		}),
		mutationOptions: () => ({
			mutationFn:
				name === "saveStory"
					? api.saveStory
					: name === "correctFact"
						? api.correctFact
						: name === "saveFact"
							? api.saveFact
							: api.saveProfile,
		}),
	});
	return {
		orpc: {
			aiProviders: { list: endpoint("providers") },
			documents: { list: endpoint("documents") },
			career: Object.fromEntries(
				[
					"facts",
					"forgottenFacts",
					"stories",
					"profile",
					"savedItems",
					"saveStory",
					"updateProfile",
					"saveFact",
					"suggestTargetRoles",
					"updateFact",
					"correctFact",
				].map((name) => [name, endpoint(name)]),
			),
		},
		client: {
			career: {
				updateProfile: api.saveProfile,
				proposeResumeFacts: api.proposeResumeFacts,
				saveResumeFacts: api.saveResumeFacts,
			},
		},
	};
});
vi.mock("@tanstack/react-router", () => ({
	useNavigate: () => api.navigate,
	createLink: (component: unknown) => component,
	useRouter: () => ({ state: { location: { pathname: "/test" } } }),
	useSearch: () => ({}),
	useRouteContext: () => ({ session: { user: { id: api.userId } } }),
	Link: ({ children }: { children: ReactNode }) => <a href="#test-link">{children}</a>,
}));
vi.mock("../shared", () => ({
	useNow: () => new Date("2026-10-08T12:00:00Z"),
	useCareerTime: () => ({
		locale: "en-US",
		timeZone: "Europe/Berlin",
		format: () => "Oct 8",
		date: () => "Oct 8",
		when: () => "Oct 8",
		relative: () => "today",
	}),
	CollapseRow: ({ children }: { children: ReactNode }) => <div>{children}</div>,
	Swap: ({ children }: { children: ReactNode }) => <div>{children}</div>,
	Eyebrow: ({ children }: { children: ReactNode }) => <p>{children}</p>,
	FilterChip: ({ children, onClick }: { children: ReactNode; onClick: () => void }) => (
		<button onClick={onClick}>{children}</button>
	),
	flash: () => {},
	withUndo: () => {},
}));
vi.mock("@/features/applications/queries", () => ({
	applicationsListQueryOptions: () => ({
		queryKey: ["applications"],
		queryFn: async () => {
			await api.read("applications");
			if (api.fail.has("applications")) throw new Error("Offline");
			return api.data.applications ?? [];
		},
		retry: false,
	}),
	applicationsListQueryKey: () => ["applications"],
}));
vi.mock("@/features/applications/use-application-actions", () => ({ useMoveWithUndo: () => api.moveWithUndo }));
vi.mock("@/features/applications/use-application-lanes", async () => {
	const { createDefaultApplicationLanes } = await import("@zhiye/schema/applications/lanes");
	return { useApplicationLanes: () => ({ lanes: createDefaultApplicationLanes(), mode: "lanes" }) };
});
vi.mock("@zhiye/ui/components/toast", () => ({ toast: { add: vi.fn() } }));

import { FactsPage } from "./facts";
import { PreferencesPage } from "./preferences";
import { ResumeFacts } from "./resume-facts";
import { StoriesPage } from "./stories";
import { setAccountScope } from "@/libs/auth/account-scope";

const profile = (): CareerProfileData => ({
	targetRoles: [],
	locations: [],
	priorities: "",
	minBase: { amount: 95000, currency: "EUR", period: "year" },
	maxOfficeDays: 2,
	noticeWeeks: 8,
	memoryMode: "auto",
});
const clients: QueryClient[] = [];
const mount = (children: ReactNode) => {
	const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
	clients.push(client);
	return render(
		<QueryClientProvider client={client}>
			<I18nProvider i18n={i18n}>{children}</I18nProvider>
		</QueryClientProvider>,
	);
};
beforeEach(() => {
	vi.clearAllMocks();
	api.fail.clear();
	api.userId = "knowledge-test-user";
	api.data = { facts: [], stories: [], profile: profile(), savedItems: [] };
	api.saveProfile.mockResolvedValue(profile());
	sessionStorage.clear();
	localStorage.clear();
	i18n.loadAndActivate({ locale: "en-US", messages: {} });
});
afterEach(() => {
	cleanup();
	clients.splice(0).forEach((client) => client.clear());
	vi.useRealTimers();
});

it("keeps the complete correction after a failed save and retries its reviewed type/scope atomically", async () => {
	const fact = {
		id: "correct-me",
		text: "Fictional original",
		category: "experience",
		applicationId: null,
		company: null,
		status: "active",
		source: { kind: "manual", quote: "Fictional original" },
		revisions: [],
		createdAt: new Date(),
		usedBy: { stories: 0, savedItems: 0 },
	};
	api.data.facts = [fact];
	api.data.applications = [{ id: "cedar", company: "Fictional Cedar", role: "Engineer" }];
	api.correctFact
		.mockRejectedValueOnce(new Error("Older server has no correction route"))
		.mockResolvedValueOnce(undefined);
	mount(<FactsPage highlight={undefined} />);
	fireEvent.click(await screen.findByRole("button", { name: "Correct" }));
	const dialog = within(await screen.findByRole("dialog", { name: "Correct this fact" }));
	fireEvent.change(dialog.getByLabelText("Fact"), { target: { value: "Fictional private correction" } });
	fireEvent.change(dialog.getByLabelText("Type"), { target: { value: "skill" } });
	await waitFor(() => expect(dialog.getByLabelText("Used for")).not.toBeDisabled());
	fireEvent.change(dialog.getByLabelText("Used for"), { target: { value: "cedar" } });
	fireEvent.click(dialog.getByRole("button", { name: "Save correction" }));
	await waitFor(() => expect(api.correctFact).toHaveBeenCalledTimes(1));
	await waitFor(() => expect(dialog.getByRole("button", { name: "Save correction" })).not.toBeDisabled());
	expect(dialog.getByLabelText("Fact")).toHaveValue("Fictional private correction");
	expect(dialog.getByLabelText("Used for")).toHaveValue("cedar");
	fireEvent.click(dialog.getByRole("button", { name: "Save correction" }));
	await waitFor(() => expect(screen.queryByRole("dialog", { name: "Correct this fact" })).not.toBeInTheDocument());
	expect(api.correctFact.mock.calls.map(([input]) => input)).toEqual(
		Array.from({ length: 2 }, () => ({
			id: fact.id,
			before: { text: fact.text, category: fact.category, applicationId: null },
			text: "Fictional private correction",
			category: "skill",
			applicationId: "cedar",
		})),
	);
});

it("discards cancelled and old-account resume reviews without saving or exposing late excerpts", async () => {
	setAccountScope(api.userId);
	api.data.documents = [{ id: "resume", type: "resume", name: "Private resume" }];
	const review = {
		id: "resume",
		name: "Private resume",
		updatedAt: new Date(),
		omitted: 0,
		proposals: [{ text: "Private career excerpt", quote: "Private career excerpt", category: "experience" }],
	};
	let finish: ((value: typeof review) => void) | undefined;
	api.proposeResumeFacts.mockImplementationOnce(
		() =>
			new Promise((resolve) => {
				finish = resolve;
			}),
	);
	const view = mount(<ResumeFacts />);
	// Choosing a resume reads it at once: the review has no separate button.
	fireEvent.click(screen.getByRole("button", { name: "Pull from my resume" }));
	await waitFor(() => expect(screen.getByRole("combobox", { name: "Resume" })).toBeEnabled());
	fireEvent.change(screen.getByRole("combobox", { name: "Resume" }), { target: { value: "resume" } });
	await waitFor(() => expect(api.proposeResumeFacts).toHaveBeenCalledTimes(1));
	fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
	fireEvent.click(screen.getByRole("button", { name: "Pull from my resume" }));
	await act(async () => {
		finish?.(review);
	});
	expect(screen.queryByDisplayValue("Private career excerpt")).toBeNull();
	api.proposeResumeFacts.mockResolvedValue(review);
	await waitFor(() => expect(screen.getByRole("combobox", { name: "Resume" })).toBeEnabled());
	fireEvent.change(screen.getByRole("combobox", { name: "Resume" }), { target: { value: "resume" } });
	await screen.findByDisplayValue("Private career excerpt");
	api.userId = "another-account";
	setAccountScope(api.userId);
	const queryClient = clients[0];
	if (!queryClient) throw new Error("Missing query client");
	view.rerender(
		<QueryClientProvider client={queryClient}>
			<I18nProvider i18n={i18n}>
				<ResumeFacts />
			</I18nProvider>
		</QueryClientProvider>,
	);
	expect(screen.queryByDisplayValue("Private career excerpt")).toBeNull();
	expect(screen.getByRole("combobox", { name: "Resume" })).toHaveValue("");
	expect(api.saveResumeFacts).not.toHaveBeenCalled();
});

it("keeps an unfinished story after navigating away and remounting, until Cancel explicitly discards it", async () => {
	let view = mount(<StoriesPage storyId={undefined} edit />);
	const title = await screen.findByRole("textbox", { name: "Title" });
	fireEvent.change(title, { target: { value: "My unfinished customer story" } });
	fireEvent.change(screen.getByRole("textbox", { name: "Situation" }), {
		target: { value: "Customers were blocked." },
	});
	view.unmount();
	view = mount(<StoriesPage storyId={undefined} edit />);
	expect(((await screen.findByRole("textbox", { name: "Title" })) as HTMLTextAreaElement).value).toBe(
		"My unfinished customer story",
	);
	expect((screen.getByRole("textbox", { name: "Situation" }) as HTMLTextAreaElement).value).toBe(
		"Customers were blocked.",
	);
	fireEvent.click(screen.getByRole("button", { name: /^Cancel$/ }));
	view.unmount();
	mount(<StoriesPage storyId={undefined} edit />);
	expect(((await screen.findByRole("textbox", { name: "Title" })) as HTMLTextAreaElement).value).toBe("");
});

it("names a missing story part, focuses it, and preserves the draft", async () => {
	const draft = { situation: "Customers were blocked.", task: " ", action: "I repaired setup." };
	const missing = ["Task"] as const;
	api.saveStory.mockImplementation(async (data) => ({ id: "saved-story", data, updatedAt: new Date() }));
	mount(<StoriesPage storyId={undefined} edit />);
	const title = await screen.findByRole("textbox", { name: "Title" });
	fireEvent.change(title, { target: { value: "Customer setup" } });
	for (const [key, value] of Object.entries(draft)) {
		const label = key.charAt(0).toUpperCase() + key.slice(1);
		const field = screen.getByRole("textbox", { name: label });
		expect(field.getAttribute("aria-required")).toBe("true");
		fireEvent.change(field, { target: { value } });
	}
	fireEvent.change(screen.getByRole("textbox", { name: "Reflection (optional)" }), {
		target: { value: "Check setup sooner next time." },
	});
	fireEvent.click(screen.getByRole("button", { name: "Save story" }));
	expect(api.saveStory).not.toHaveBeenCalled();
	expect(screen.getAllByRole("alert").map((alert) => alert.textContent)).toEqual(
		missing.map((label) => `Complete ${label} before saving.`),
	);
	await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("textbox", { name: missing[0] })));
	for (const label of missing) {
		const field = screen.getByRole("textbox", { name: label });
		expect(field.getAttribute("aria-invalid")).toBe("true");
		expect(document.getElementById(field.getAttribute("aria-describedby") ?? "")?.textContent).toBe(
			`Complete ${label} before saving.`,
		);
	}
	expect((title as HTMLTextAreaElement).value).toBe("Customer setup");
	expect((screen.getByRole("textbox", { name: "Reflection (optional)" }) as HTMLTextAreaElement).value).toBe(
		"Check setup sooner next time.",
	);
	for (const label of missing) {
		fireEvent.change(screen.getByRole("textbox", { name: label }), {
			target: { value: `${label} detail` },
		});
	}
	fireEvent.change(screen.getByRole("textbox", { name: "Reflection (optional)" }), { target: { value: "" } });
	fireEvent.click(screen.getByRole("button", { name: "Save story" }));
	await waitFor(() =>
		expect(api.saveStory).toHaveBeenCalledWith(
			expect.objectContaining({ result: "", reflection: "" }),
			expect.anything(),
		),
	);
	expect(screen.queryByRole("alert")).toBeNull();
});

it("focuses a missing story title before missing parts and associates its error", async () => {
	mount(<StoriesPage storyId={undefined} edit />);
	const title = await screen.findByRole("textbox", { name: "Title" });
	fireEvent.click(screen.getByRole("button", { name: "Save story" }));
	await waitFor(() => expect(document.activeElement).toBe(title));
	expect(document.getElementById(title.getAttribute("aria-describedby") ?? "")?.textContent).toBe(
		"Give the story a title before you can save.",
	);
	expect(api.saveStory).not.toHaveBeenCalled();
});

it("does not show another story for a missing explicit story ID", async () => {
	api.data.stories = [
		{
			id: "existing",
			updatedAt: new Date(),
			data: {
				title: "Unrelated story",
				situation: "S",
				task: "T",
				action: "A",
				result: "",
				reflection: "",
				tags: [],
				factIds: [],
			},
		},
	];
	mount(<StoriesPage storyId="deleted" edit={false} />);
	await screen.findByRole("heading", { name: "Story not found" });
	expect(screen.queryByRole("button", { name: /^Edit$/ })).toBeNull();
});

it.each([
	["facts", () => <FactsPage highlight={undefined} />],
	["stories", () => <StoriesPage storyId={undefined} edit={false} />],
	["profile", () => <PreferencesPage />],
] as const)("shows a recoverable error for failed %s, then loads after retry", async (key, page) => {
	api.fail.add(key);
	mount(page());
	await screen.findByRole("alert");
	api.fail.delete(key);
	fireEvent.click(screen.getByRole("button", { name: "Try again" }));
	await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
	expect(api.read.mock.calls.filter(([name]) => name === key).length).toBeGreaterThan(1);
});

it("does not claim an Ask first privacy default when the saved memory setting fails to load", async () => {
	api.fail.add("profile");
	mount(<FactsPage highlight={undefined} />);
	await screen.findByRole("alert");
	expect(screen.queryByRole("radio", { name: "Ask first" })).toBeNull();
});

it("saves only memory consent from Facts, preserving other cached preferences", async () => {
	mount(<FactsPage highlight={undefined} />);
	fireEvent.click(await screen.findByRole("button", { name: "Change" }));
	fireEvent.click(await screen.findByRole("radio", { name: "Never" }));
	await waitFor(() => expect(api.saveProfile).toHaveBeenCalledWith({ memoryMode: "off" }, expect.anything()));
	expect(clients[0]?.getQueryData(["profile"])).toEqual({ ...profile(), memoryMode: "off" });
});

it.each([false, true])("serializes rapid memory choices, including an earlier failed save (%s)", async (fails) => {
	api.data.profile = { ...profile(), memoryMode: "ask" };
	let resolveFirst: (() => void) | undefined;
	let rejectFirst: ((error: Error) => void) | undefined;
	let resolveLast: (() => void) | undefined;
	api.saveProfile
		.mockImplementationOnce(
			() =>
				new Promise<void>((resolve, reject) => {
					resolveFirst = resolve;
					rejectFirst = reject;
				}),
		)
		.mockImplementationOnce(
			() =>
				new Promise<void>((resolve) => {
					resolveLast = resolve;
				}),
		);
	mount(<FactsPage highlight={undefined} />);
	fireEvent.click(await screen.findByRole("button", { name: "Change" }));
	fireEvent.click(await screen.findByRole("radio", { name: "Automatically" }));
	await waitFor(() => expect(api.saveProfile).toHaveBeenCalledTimes(1));
	await act(async () => fireEvent.click(screen.getByRole("radio", { name: "Never" })));
	expect(api.saveProfile).toHaveBeenCalledTimes(1);
	await act(async () => {
		if (fails) rejectFirst?.(new Error("Offline"));
		else resolveFirst?.();
	});
	await waitFor(() => expect(api.saveProfile).toHaveBeenCalledTimes(2));
	expect(api.saveProfile.mock.calls.map(([input]) => input)).toEqual([{ memoryMode: "auto" }, { memoryMode: "off" }]);
	await act(async () => resolveLast?.());
	expect(clients[0]?.getQueryData(["profile"])).toEqual({ ...profile(), memoryMode: "off" });
});

it("rejects salary shorthand without autosaving a different number, and accepts a full amount", async () => {
	mount(<PreferencesPage />);
	const input = await screen.findByRole("textbox", { name: "Minimum base salary" });
	fireEvent.focus(input);
	fireEvent.change(input, { target: { value: "95k" } });
	fireEvent.blur(input);
	expect(input.getAttribute("aria-invalid")).toBe("true");
	expect((input as HTMLInputElement).value).toBe("95k");
	expect(api.saveProfile).not.toHaveBeenCalled();
	fireEvent.focus(input);
	fireEvent.change(input, { target: { value: "96,000" } });
	fireEvent.blur(input);
	// Blurring the next field commits the completed amount immediately.
	fireEvent.blur(screen.getByRole("spinbutton", { name: "Notice period" }));
	await waitFor(() =>
		expect(api.saveProfile).toHaveBeenCalledWith(
			expect.objectContaining({ minBase: { amount: 96000, currency: "EUR", period: "year" } }),
		),
	);
	expect(input.getAttribute("aria-invalid")).toBeNull();
	expect(api.saveProfile.mock.calls.at(-1)?.[0].memoryMode).toBeUndefined();
});

it("lets an existing office-day requirement return to unspecified", async () => {
	mount(<PreferencesPage />);
	const any = await screen.findByRole("radio", { name: /^Any$/ });
	fireEvent.click(any);
	fireEvent.blur(screen.getByRole("spinbutton", { name: "Notice period" }));
	await waitFor(() => expect(api.saveProfile).toHaveBeenCalledWith(expect.objectContaining({ maxOfficeDays: null })));
});

it("hands the selected story to Practise for the next interview", async () => {
	api.data.applications = [
		{
			id: "next-application",
			company: "Next Co",
			role: "Engineer",
			status: "interview",
			activity: [
				{
					id: "next-interview",
					type: "interview",
					at: new Date("2026-10-09T12:00:00Z"),
					kind: "technical",
					durationMinutes: 60,
					location: "",
					notes: "",
					participants: [],
					audience: "hiring-manager",
					timezone: "UTC",
				},
			],
		},
	];
	api.data.facts = [
		{ id: "backing-fact", status: "active", applicationId: null, revisions: [], updatedAt: new Date("2026-10-01") },
	];
	api.data.stories = [
		{
			id: "chosen-story",
			updatedAt: new Date(),
			data: {
				title: "Story to practise",
				situation: "S",
				task: "T",
				action: "A",
				result: "",
				reflection: "",
				tags: [],
				factIds: ["backing-fact"],
			},
		},
	];
	mount(<StoriesPage storyId="chosen-story" edit={false} />);
	const button = await screen.findByRole("button", { name: /^Practice for Next Co$/ });
	fireEvent.click(button);
	expect(api.navigate).toHaveBeenCalledWith(
		expect.objectContaining({
			params: { applicationId: "next-application", tab: "practise" },
			search: { speak: true, story: "chosen-story", round: "next-interview" },
		}),
	);
});

it("opens a backed story for practice with no application when no interviews exist", async () => {
	api.data.applications = [];
	api.data.facts = [
		{ id: "backing-fact", status: "active", applicationId: null, revisions: [], updatedAt: new Date("2026-10-01") },
	];
	api.data.stories = [
		{
			id: "chosen-story",
			updatedAt: new Date(),
			data: {
				title: "Story to practise",
				situation: "S",
				task: "T",
				action: "A",
				result: "",
				reflection: "",
				tags: [],
				factIds: ["backing-fact"],
			},
		},
	];
	mount(<StoriesPage storyId="chosen-story" edit={false} />);
	const button = await screen.findByRole("button", { name: /^Practice$/ });
	expect(button).not.toHaveAttribute("aria-disabled", "true");
	fireEvent.click(button);
	expect(api.navigate).toHaveBeenCalledWith(
		expect.objectContaining({
			to: "/dashboard/career/knowledge/stories/{-$storyId}",
			params: { storyId: "chosen-story" },
			search: { practice: true },
		}),
	);
});

it("doesn't offer Practice for a story with no facts to back it (L6-07)", async () => {
	api.data.applications = [
		{
			id: "next-application",
			company: "Next Co",
			role: "Engineer",
			status: "interview",
			activity: [
				{
					id: "next-interview",
					type: "interview",
					at: new Date("2026-10-09T12:00:00Z"),
					kind: "technical",
					durationMinutes: 60,
					location: "",
					notes: "",
					participants: [],
					audience: "hiring-manager",
					timezone: "UTC",
				},
			],
		},
	];
	api.data.stories = [
		{
			id: "unbacked-story",
			updatedAt: new Date(),
			data: {
				title: "Story without facts",
				situation: "S",
				task: "T",
				action: "A",
				result: "",
				reflection: "",
				tags: [],
				factIds: [],
			},
		},
	];
	mount(<StoriesPage storyId="unbacked-story" edit={false} />);
	const button = await screen.findByRole("button", { name: /^Practice$/ });
	expect(button).toHaveAttribute("aria-disabled", "true");
	fireEvent.click(button);
	expect(api.navigate).not.toHaveBeenCalled();
});

// Locale formats themselves belong to parseAmount's own tests; this proves the page parses in the interface locale.
it("saves salary entered using the interface locale's separators without changing magnitude", async () => {
	i18n.loadAndActivate({ locale: "de-DE", messages: {} });
	mount(<PreferencesPage />);
	const input = await screen.findByRole("textbox", { name: "Minimum base salary" });
	fireEvent.focus(input);
	fireEvent.change(input, { target: { value: "96.000,50" } });
	fireEvent.blur(input);
	fireEvent.blur(screen.getByRole("spinbutton", { name: "Notice period" }));
	await waitFor(() =>
		expect(api.saveProfile).toHaveBeenCalledWith(
			expect.objectContaining({ minBase: { amount: 96000.5, currency: "EUR", period: "year" } }),
		),
	);
});

it("publishes target roles to search consumers only after a successful preference save", async () => {
	const write: { resolve?: (value: ReturnType<typeof profile>) => void } = {};
	api.saveProfile.mockReturnValueOnce(
		new Promise<ReturnType<typeof profile>>((resolve) => {
			write.resolve = resolve;
		}),
	);
	mount(<PreferencesPage />);
	const field = await screen.findByRole("textbox", { name: "Target roles" });
	act(() => clients.at(-1)?.setQueryData(["profile"], { ...profile(), memoryMode: "off" }));
	fireEvent.change(field, { target: { value: "Reviewed platform engineer" } });
	fireEvent.keyDown(field, { key: "Enter" });
	fireEvent.blur(field);
	await waitFor(() => expect(api.saveProfile).toHaveBeenCalled());
	expect(clients.at(-1)?.getQueryData(["profile"])).toMatchObject({ targetRoles: [] });
	write.resolve?.({ ...profile(), targetRoles: ["Reviewed platform engineer"] });
	await waitFor(() =>
		expect(clients.at(-1)?.getQueryData(["profile"])).toMatchObject({
			targetRoles: ["Reviewed platform engineer"],
			memoryMode: "off",
		}),
	);
});
