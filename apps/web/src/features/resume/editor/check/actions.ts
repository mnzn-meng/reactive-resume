import type { CheckIssue } from "./issues";
import type { ResumeData } from "@zhiye/schema/resume/data";
import { t } from "@lingui/core/macro";
import { toast } from "@zhiye/ui/components/toast";
import { useBreakpoint } from "@zhiye/ui/hooks/use-breakpoint";
import { useEditorStore } from "../store";
import { useEditorMode } from "../use-editor-mode";
import { getScrollBehavior, revealSelectionInPanel } from "../write/reveal";
import { checkFor } from "./use-check";
import { useResumeStore } from "@/features/resume/builder/draft";
import { undoToast } from "@/features/resume/builder/undo-toast";

/** The author's Check choices on a draft, created on first use. */
export function checkStateOf(draft: ResumeData) {
	draft.metadata.check ??= { ignored: [], hiddenTerms: [] };
	return draft.metadata.check;
}

/** One undo step, confirmed in a toast whose Undo takes back this change only (see `undoToast`). */
export function editWithUndo(edit: (draft: ResumeData) => void, message: string) {
	useResumeStore.getState().updateResumeData(edit, { newStep: true });
	undoToast(message);
}

/** Scrolls the page to an issue's pin, or the panel to its card. */
export function scrollToIssue(key: string, where: "page" | "panel") {
	requestAnimationFrame(() => {
		const selector =
			where === "page" ? `[data-issue-pin="${CSS.escape(key)}"]` : `[data-issue-card="${CSS.escape(key)}"]`;
		document.querySelector(selector)?.scrollIntoView({ block: "center", behavior: getScrollBehavior() });
	});
}

/** What a Check card can do: fix, open the field in Write, show its line on the page, or set it aside. */
export function useCheckActions() {
	const [, setMode] = useEditorMode();
	const breakpoint = useBreakpoint();

	/** The same issue against the current draft: deferred results can lag behind a structural edit. */
	const fresh = (issue: CheckIssue) => {
		const data = useResumeStore.getState().resume?.data;
		return data ? (checkFor(data).issues.find((entry) => entry.key === issue.key) ?? null) : null;
	};
	const changed = () => toast.add({ description: t`This issue changed. Review it again.` });

	const showOnPage = (issue: CheckIssue) => {
		const current = fresh(issue);
		if (!current) return changed();
		useEditorStore.setState({ checkIssue: current.key, pageView: "page" });
		// The page is behind the drawer on tablets and in its own view on phones.
		if (breakpoint === "tablet") useEditorStore.setState({ panelHidden: true });
		if (breakpoint === "mobile") useEditorStore.setState({ mobileView: "page" });
		scrollToIssue(current.key, "page");
	};

	const fix = (issue: CheckIssue) => {
		const current = fresh(issue);
		if (!current) return changed();

		if (current.fix.kind === "apply") {
			editWithUndo(current.fix.apply, t`${current.fix.done}. Issue resolved.`);
			useEditorStore.setState({ checkIssue: null });
			return;
		}

		setMode("write");
		if (breakpoint === "mobile") useEditorStore.setState({ mobileView: "write" });
		revealSelectionInPanel(current.fix.target);
	};

	const ignore = (issue: CheckIssue) => {
		const current = fresh(issue);
		if (!current) return changed();

		editWithUndo(
			(draft) => {
				const state = checkStateOf(draft);
				if (!state.ignored.includes(current.key)) state.ignored.push(current.key);
			},
			current.keepLabel ? t`Kept as it is` : t`Issue ignored`,
		);
		useEditorStore.setState({ checkIssue: null });
	};

	const restoreIgnored = (key?: string) =>
		editWithUndo(
			(draft) => {
				const state = checkStateOf(draft);
				state.ignored = key ? state.ignored.filter((entry) => entry !== key) : [];
			},
			key ? t`Issue restored` : t`Ignored issues are back`,
		);

	return { showOnPage, fix, ignore, restoreIgnored };
}
