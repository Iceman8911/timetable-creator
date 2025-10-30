import type { DayOfWeekSchema } from "~/models/timespan";

export const DATE_FNS_FORMATTER = {
	DAY_OF_WEEK: "eeee",
	TWELVE_HOUR: "hh:mm a",
	TWENTY_FOUR_HOUR: "HH:mm",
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
