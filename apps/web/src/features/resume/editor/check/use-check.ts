import type { CheckIssue } from "./issues";
import type { AtsReport } from "@zhiye/resume/ats";
import type { ResumeData } from "@zhiye/schema/resume/data";
import { useDeferredValue, useMemo } from "react";
import { lintResumeForAts } from "@zhiye/resume/ats";
import { buildIssues } from "./issues";
import { useResumeData } from "@/features/resume/builder/draft";

export type CheckResult = { data: ResumeData; report: AtsReport; issues: CheckIssue[] };

// Resume data is replaced, never mutated, so one result per snapshot serves every panel and page layer.
const results = new WeakMap<ResumeData, CheckResult>();

export function checkFor(data: ResumeData): CheckResult {
	const cached = results.get(data);
	if (cached) return cached;

	const report = lintResumeForAts(data);
	const result = { data, report, issues: buildIssues(report, data) };
	results.set(data, result);
	return result;
}

/** The live checks on the resume as it is now (deferred, so typing stays smooth), with numbered issues. */
export function useCheck(): CheckResult | null {
	const data = useDeferredValue(useResumeData());
	return useMemo(() => (data ? checkFor(data) : null), [data]);
}

/** Open issues, for the badge on the Check tab. Ignored ones don't count. */
export function useOpenIssueCount(): number {
	const data = useDeferredValue(useResumeData());
	return useMemo(() => (data ? checkFor(data).report.findings.length : 0), [data]);
}
