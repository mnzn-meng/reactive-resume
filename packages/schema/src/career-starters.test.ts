import { expect, it } from "vite-plus/test";
import { coachStarters } from "./career-starters";

it("puts the next interview first, and found roles only when there are some", () => {
	expect(coachStarters({ opportunities: 0 }).map((item) => item.kind)).toEqual(["story", "practice", "direction"]);
	expect(coachStarters({ nextInterviewCompany: "Northwind", opportunities: 4 })).toEqual([
		{ kind: "interview", company: "Northwind" },
		{ kind: "opportunities" },
		{ kind: "story" },
	]);
	expect(coachStarters({ opportunities: 2 }).map((item) => item.kind)).toEqual(["opportunities", "story", "practice"]);
});
