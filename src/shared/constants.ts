import type { DayOfWeekSchema } from "~/models/timespan";

export const DATE_FNS_FORMATTER = {
	/* E.g. Wednesday 3rd October, 2025 */
	DAY_MONTH_YEAR: "eeee do MMMM, y",
	DAY_OF_MONTH: "d",
	DAY_OF_WEEK: "eeee",
	DAY_OF_YEAR: "D",
	MONTH_AND_DAY: "MMMM d",
	MONTH_OF_YEAR: "MMMM",
	TWELVE_HOUR: "hh:mm a",
	TWENTY_FOUR_HOUR: "HH:mm",
	/** The hypens are for parsing dates into date input values like "2025-10-02" */
	YEAR_MONTH_DAY: "y-MM-dd",
} as const;

export const DAYS_OF_WEEK = [
	"Monday",
	"Tuesday",
	"Wednesday",
	"Thursday",
	"Friday",
	"Saturday",
	"Sunday",
] as const satisfies ReadonlyArray<DayOfWeekSchema>;
