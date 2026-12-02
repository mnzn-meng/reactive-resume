import type { ApplicationTimelineEntry, InterviewTimelineEntry } from "./data";
import { expect, it } from "vite-plus/test";
import { upcomingApplicationEvents } from "./upcoming";

const now = new Date("2030-01-03T10:00:00Z");
const interview: InterviewTimelineEntry = {
	id: "round",
	type: "interview",
	at: now,
	kind: "technical",
	durationMinutes: 60,
	timezone: "UTC",
	participants: [],
	audience: "other",
	location: "",
	notes: "",
};
const application = {
	id: "offer-job",
	status: "offer" as const,
	activity: [interview] as ApplicationTimelineEntry[],
	followUpAt: "2030-01-03T11:00:00Z",
	followUpDateOnly: false,
	followUpNote: "Email Maya",
};

it("keeps simultaneous interview and follow-up dates rather than only Next step", () => {
	expect(upcomingApplicationEvents([application], now, "UTC").map(({ kind, at }) => [kind, at.toISOString()])).toEqual([
		["interview", "2030-01-03T10:00:00.000Z"],
		["follow-up", "2030-01-03T11:00:00.000Z"],
	]);
	expect(upcomingApplicationEvents([application], now, "UTC").map((row) => row.kind)).toEqual([
		"interview",
		"follow-up",
	]);
});

it("uses account-clock date-only follow-ups, exact midnight instants, stable ties and ongoing interviews", () => {
	const day = { ...application, activity: [], followUpAt: "2030-01-03T00:00:00Z", followUpDateOnly: true };
	expect(upcomingApplicationEvents([day], now, "Pacific/Honolulu")[0]?.at).toEqual(new Date("2030-01-03T19:00:00Z"));
	expect(upcomingApplicationEvents([{ ...day, followUpDateOnly: false }], now, "Pacific/Honolulu")).toEqual([]);
	const ongoing = {
		...application,
		activity: [{ ...interview, at: new Date("2030-01-03T09:30:00Z") }],
		followUpAt: null,
	};
	expect(upcomingApplicationEvents([ongoing], now, "UTC")).toHaveLength(1);
	expect(
		upcomingApplicationEvents(
			[{ ...ongoing, activity: [{ ...interview, at: new Date("2030-01-03T08:59:00Z") }] }],
			now,
			"UTC",
		),
	).toEqual([]);
	const tied = ["b", "a"].map((id) => ({ ...application, id, activity: [] }));
	expect(upcomingApplicationEvents(tied, now, "UTC").map((row) => row.application.id)).toEqual(["a", "b"]);
});
