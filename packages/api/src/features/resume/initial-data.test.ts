import { describe, expect, it } from "vite-plus/test";
import { sampleResumeData } from "@zhiye/schema/resume/sample";
import { createResumeData } from "./initial-data";

describe("createResumeData", () => {
	it("starts a blank resume with the account's name and email", () => {
		const data = createResumeData({ name: "Sam Lee", email: "sam@example.test" });
		expect(data.basics).toMatchObject({ name: "Sam Lee", email: "sam@example.test" });
	});

	it("keeps a sample's own contact details and person", () => {
		const data = createResumeData({ withSampleData: true, email: "sam@example.test", name: "Guest" });
		expect(data.basics.email).toBe(sampleResumeData.basics.email);
		expect(data.basics.name).toBe(sampleResumeData.basics.name);
	});

	it("starts a blank resume on a readable Latin pairing", () => {
		const us = createResumeData({ locale: "en-US" });
		expect(us.metadata.typography.heading.fontFamily).toBe("Source Serif 4");
		expect(us.metadata.typography.body.fontFamily).toBe("Source Sans 3");
		expect(us.metadata.design.colors.primary).toBe("rgba(47, 90, 138, 1)");
	});

	// Paper is a choice the writer makes, not a guess from the interface language: a Chinese applicant reading the
	// English interface prints on A4, and the creation form says A4 while it patches nothing.
	it.each(["en-US", "en-GB", "es-ES", "fr-FR", "zh-CN", "de-DE"] as const)(
		"starts a blank resume on A4 for %s",
		(locale) => {
			expect(createResumeData({ locale }).metadata.page.format).toBe("a4");
		},
	);

	it("starts a blank resume without references, interests or volunteering on the page", () => {
		const data = createResumeData({ locale: "zh-CN" });
		expect(data.sections.references.hidden).toBe(true);
		expect(data.sections.interests.hidden).toBe(true);
		expect(data.sections.volunteer.hidden).toBe(true);
		expect(data.sections.experience.hidden).toBe(false);
	});

	it("sets a Chinese resume in Chinese faces, on A4", () => {
		const cn = createResumeData({ locale: "zh-CN" });
		expect(cn.metadata.typography.heading.fontFamily).toBe("Noto Serif SC");
		expect(cn.metadata.typography.heading.fontWeights).toEqual(["700"]);
		expect(cn.metadata.typography.body.fontFamily).toBe("Noto Sans SC");
		expect(cn.metadata.page.format).toBe("a4");
	});
});
