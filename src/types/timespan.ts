import type { DayOfWeekSchema } from "~/shared/schema";

export type Timespan = {
	/** Represents a number from 0 till 1440 which maps to a time in the 24 hour format.
	 *
	 * @example  0  = `00:00`
	 * @example  720  = `12:00`
	 * @example  1439  = `23:59`
	 */
	start: number;
	/** Represents a number from 0 till 1440 which maps to a time in the 24 hour format.
	 *
	 * @example  0  = `00:00`
	 * @example  720  = `12:00`
	 * @example  1439  = `23:59`
	 */
	end: number;
};
export type TimespansPerDay = Array<
	[DayOfWeekSchema | "???", ReadonlyArray<Timespan>]
>;
