import * as v from "valibot";

export const TimeString24HourSchema = v.pipe(
	v.string(),
	v.custom<`${number}:${number}`>((val) =>
		/^([01]\d|2[0-3]):([0-5]\d)$/.test(String(val)),
	),
);
export type TimeString24HourSchema = v.InferOutput<
	typeof TimeString24HourSchema
>;

export const DayOfWeekSchema = v.union([
	v.literal("Monday"),
	v.literal("Tuesday"),
	v.literal("Wednesday"),
	v.literal("Thursday"),
	v.literal("Friday"),
	v.literal("Saturday"),
	v.literal("Sunday"),
]);
export type DayOfWeekSchema = v.InferOutput<typeof DayOfWeekSchema>;
