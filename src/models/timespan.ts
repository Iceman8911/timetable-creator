/** biome-ignore-all lint/correctness/noConstructorReturn: <For reactivity in solidjs> */
import { ReactiveMap } from "@solid-primitives/map";
import * as dateFns from "date-fns";
import { createMutable } from "solid-js/store";
import * as v from "valibot";
import { DATE_FNS_FORMATTER, DAYS_OF_WEEK } from "~/shared/constants";
import {
	convert24HourStringToDate,
	convertDateTo12HourString,
    convertDateToMonthOfYear,
} from "~/utils/date-and-time";
import { getRandomUUID } from "~/utils/random";

const {
	DAY_OF_WEEK: DAY_OF_WEEK_FORMATTER,
	DAY_OF_MONTH: DAY_OF_MONTH_FORMATTER,
	MONTH_OF_YEAR: MONTH_OF_YEAR_FORMATTER,
} = DATE_FNS_FORMATTER;

export const TimeString12HourSchema = v.pipe(
	v.string(),
	v.custom<`${number}:${number} ${"AM" | "PM"}`>((val) =>
		/^([01]\d|2[0-3]):([0-5]\d) \b(?:AM|PM)\b$/.test(String(val)),
	),
);
export type TimeString12HourSchema = v.InferOutput<
	typeof TimeString12HourSchema
>;

export const TimeString24HourSchema = v.pipe(
	v.string(),
	v.custom<`${number}:${number}`>((val) =>
		/^([01]\d|2[0-3]):([0-5]\d)/.test(String(val)),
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

export const MonthOfYearSchema = v.union([
	v.literal("January"),
	v.literal("February"),
	v.literal("March"),
	v.literal("April"),
	v.literal("May"),
	v.literal("June"),
	v.literal("July"),
	v.literal("August"),
	v.literal("September"),
	v.literal("October"),
	v.literal("November"),
	v.literal("December"),
]);
export type MonthOfYearSchema = v.InferOutput<typeof MonthOfYearSchema>;

/** A period of time within the same day, e.g. From 9pm till 11pm.
 *
 * Uses 12-hour strings for consistency but can be initialized from 24-hour strings that time inputs produce.
 */
class Timespan {
	readonly id: string = getRandomUUID();

	/** When the timespan starts */
	readonly start: Date;

	/** When the timespan ends */
	readonly end: Date;

	constructor(
		arg:
			| { type: "date"; start: Date; end: Date }
			| {
					type: "24hrTime";
					startTime: TimeString24HourSchema;
					endTime: TimeString24HourSchema;
					refDate: Date;
			  },
	) {
		switch (arg.type) {
			case "date": {
				this.start = arg.start;
				this.end = arg.end;
				break;
			}

			case "24hrTime": {
				this.start = convert24HourStringToDate(arg.startTime, arg.refDate);
				this.end = convert24HourStringToDate(arg.endTime, arg.refDate);
				break;
			}
		}

		return createMutable(this);
	}

	private get _startInMilliseconds(): number {
		return this.start.getTime();
	}

	private get _endInMilliseconds(): number {
		return this.end.getTime();
	}

	/** In milliseconds */
	get timespan(): number {
		return this._endInMilliseconds - this._startInMilliseconds;
	}

	/** @example "11:04 AM" */
	get startTimeString(): TimeString12HourSchema {
		return convertDateTo12HourString(this.start);
	}

	/** @example "4:32 PM" */
	get endTimeString(): TimeString12HourSchema {
		return convertDateTo12HourString(this.end);
	}

	/** @example "11:04 AM - 4:32 PM" */
	get timeSpanString(): `${TimeString12HourSchema} - ${TimeString12HourSchema}` {
		return `${this.startTimeString} - ${this.endTimeString}`;
	}

	get dayOfWeek(): DayOfWeekSchema {
		return v.parse(
			DayOfWeekSchema,
			dateFns.format(this.start, DAY_OF_WEEK_FORMATTER),
		);
	}

	get dayOfMonth(): `${number}` {
		return `${Number(dateFns.format(this.start, DAY_OF_MONTH_FORMATTER))}`;
	}

	get monthOfYear(): MonthOfYearSchema {
		return convertDateToMonthOfYear(this.start);
	}
}

/** An optimized (?) collection of timespans */
export class TimespanCollection {
	/** map of timespans indexed by their id */
	private _timespans = new ReactiveMap<string, Timespan>();

	constructor() {
		return createMutable(this);
	}

	get values(): MapIterator<Timespan> {
		return this._timespans.values();
	}

	addTimespan(
		...args: ReadonlyArray<
			| { type: "timespan"; timespan: Timespan }
			| ConstructorParameters<typeof Timespan>[0]
		>
	) {
		for (const arg of args) {
			const timespan =
				arg.type === "timespan" ? arg.timespan : new Timespan(arg);

			this._timespans.set(timespan.id, timespan);
		}
	}

	/** Removes any timespans with the given ids */
	removeTimespans(...ids: ReadonlyArray<string>): void {
		for (const id of ids) {
			this._timespans.delete(id);
		}
	}

	getTimespans(
		arg:
			| { type: "id"; id: string }
			| { type: "start"; start: Date }
			| { type: "end"; end: Date }
			| { type: "startAndEnd"; start: Date; end: Date }
			| { type: "day"; day: DayOfWeekSchema }
      | { type: "dayOfMonth"; day: `${number}`;  month:MonthOfYearSchema}
	): IteratorObject<Timespan> {
		switch (arg.type) {
			case "id": {
				const possibleTimespan = this._timespans.get(arg.id);

				return Iterator.from(possibleTimespan ? [possibleTimespan] : []);
			}
			case "start": {
				return this.values
					.filter((val) => val.start.getTime() === arg.start.getTime())
			}
			case "end": {
				return this.values
					.filter((val) => val.end.getTime() === arg.end.getTime())
			}
			case "startAndEnd": {
				return this.values
					.filter(
						(val) =>
							val.start.getTime() === arg.start.getTime() &&
							val.end.getTime() === arg.end.getTime(),
					)
			}
			case "day": {
				return this.values.filter((val) => val.dayOfWeek === arg.day)
			}
			case "dayOfMonth":{
        return this.values.filter((val) => val.monthOfYear === arg.month && val.dayOfMonth === arg.day)
			}
		}
	}
}

type TimespanArray = ReadonlyArray<Timespan>;

export type TimespansInADay = Readonly<Record<DayOfWeekSchema, TimespanArray>>;
