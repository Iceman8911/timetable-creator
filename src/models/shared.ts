import * as v from "valibot";

export const NumberBetweenZeroAndOneInclusivelySchema = v.pipe(
	v.number(),
	v.toMinValue(0),
	v.toMaxValue(1),
);
export type NumberBetweenZeroAndOneInclusivelySchema = v.InferOutput<
	typeof NumberBetweenZeroAndOneInclusivelySchema
>;

export const OccurenceFrequencySchema = v.union([
	v.literal("once"),
	v.literal("daily"),
	v.literal("weekly"),
	v.literal("monthly"),
	v.literal("yearly"),
	// // For flexible activities
	// v.literal("as-needed"),
]);
export type OccurenceFrequencySchema = v.InferOutput<
	typeof OccurenceFrequencySchema
>;
