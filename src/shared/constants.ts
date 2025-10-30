import type { DayOfWeekSchema } from "~/models/timespan";

export const DAY_OF_WEEK_FORMATTER = "eeee";

export const DaysOfWeek = [
	"Monday",
	"Tuesday",
	"Wednesday",
	"Thursday",
	"Friday",
	"Saturday",
	"Sunday",
] as const satisfies ReadonlyArray<DayOfWeekSchema>;
