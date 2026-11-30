import { describe, expect, it } from "vite-plus/test";
import { dateFormatOnOffer, type DateFormatOption, dateFormatsOnOffer } from "./date-formats";

const english: DateFormatOption[] = [
	{ value: "short", label: "Mar 2022" },
	{ value: "long", label: "March 2022" },
	{ value: "numeric", label: "03/2022" },
	{ value: "iso", label: "2022-03" },
];

// Chinese months have no short form: "short" and "long" print the same sample.
const chinese: DateFormatOption[] = [
	{ value: "short", label: "2022 年 3 月" },
	{ value: "long", label: "2022 年 3 月" },
	{ value: "numeric", label: "03/2022" },
	{ value: "iso", label: "2022-03" },
];

describe("date formats on offer", () => {
	it("offers every format when each prints differently", () => {
		expect(dateFormatsOnOffer(english).map((option) => option.value)).toEqual(["short", "long", "numeric", "iso"]);
	});

	it("offers one of two formats that print alike", () => {
		expect(dateFormatsOnOffer(chinese).map((option) => option.value)).toEqual(["short", "numeric", "iso"]);
	});

	it("shows a duplicate as the format it repeats", () => {
		// A document saved on "long" still selects the visible choice rather than nothing.
		expect(dateFormatOnOffer(chinese, "long")).toBe("short");
		expect(dateFormatOnOffer(english, "long")).toBe("long");
		expect(dateFormatOnOffer(chinese, "iso")).toBe("iso");
	});
});
