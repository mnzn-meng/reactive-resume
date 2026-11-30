import type { DateFormat } from "@zhiye/schema/resume/dates";

export type DateFormatOption = { value: DateFormat; label: string };

/**
 * The formats worth offering: one per printed sample. A language whose months have no short form prints "short"
 * and "long" the same way ("2022 年 3 月"), and two identical choices only ask the writer to guess.
 */
export function dateFormatsOnOffer(options: readonly DateFormatOption[]): DateFormatOption[] {
	return options.filter((option, index) => options.findIndex((other) => other.label === option.label) === index);
}

/** The choice that prints this format's dates: one the picker leaves out shows as the format it repeats. */
export function dateFormatOnOffer(options: readonly DateFormatOption[], value: DateFormat): DateFormat {
	const label = options.find((option) => option.value === value)?.label;
	return dateFormatsOnOffer(options).find((option) => option.label === label)?.value ?? value;
}
