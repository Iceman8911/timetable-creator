import * as v from "valibot";

export const CalenderMonthOnSelectDayPropsSchema = v.pipe(
	v.object({ day: v.number(), month: v.number(), year: v.number() }),
	v.readonly(),
);
export type CalenderMonthPropsSchema = v.InferOutput<
	typeof CalenderMonthOnSelectDayPropsSchema
>;
