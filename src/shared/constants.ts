import type { DayOfWeekSchema } from "~/models/timespan";

export const DaysOfWeek = [
	"Monday",
	"Tuesday",
	"Wednesday",
	"Thursday",
	"Friday",
	"Saturday",
	"Sunday",
] as const satisfies ReadonlyArray<DayOfWeekSchema>;
