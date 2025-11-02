import * as v from "valibot";

export const NumberBetweenZeroAndOneInclusivelySchema = v.pipe(
	v.number(),
	v.toMinValue(0),
	v.toMaxValue(1),
);
export type NumberBetweenZeroAndOneInclusivelySchema = v.InferOutput<
	typeof NumberBetweenZeroAndOneInclusivelySchema
>;
