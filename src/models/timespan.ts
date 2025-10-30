/** biome-ignore-all lint/correctness/noConstructorReturn: <For reactivity in solidjs> */
import * as dateFns from "date-fns";
import { createMutable } from "solid-js/store";
import * as v from "valibot";
import { DAY_OF_WEEK_FORMATTER } from "~/shared/constants";
import { getRandomUUID } from "~/utils/random";

const TWELVE_HOUR_FORMATTER = "hh:mm a";
const TWENTY_FOUR_HOUR_FORMATTER = "HH:mm";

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

/** A period of time, e.g. From 9pm till 1am the next day.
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
			| { type: "normal"; start: Date; end: Date }
			| {
					type: "24hrTime";
					startTime: TimeString24HourSchema;
					endTime: TimeString24HourSchema;
					refDate: Date;
			  },
	) {
		switch (arg.type) {
			case "normal": {
				this.start = arg.start;
				this.end = arg.end;
				break;
			}

			case "24hrTime": {
				this.start = Timespan._convert24HourStringToDate(
					arg.startTime,
					arg.refDate,
				);
				this.end = Timespan._convert24HourStringToDate(
					arg.endTime,
					arg.refDate,
				);
				break;
			}
		}

		return createMutable(this);
	}

	private static _convertDateTo12HourString(
		date: Date,
	): TimeString12HourSchema {
		return v.parse(
			TimeString12HourSchema,
			dateFns.format(date, TWELVE_HOUR_FORMATTER),
		);
	}

	private static _convert24HourStringToDate(
		str: TimeString24HourSchema,
		referenceDate: Date,
	): Date {
		return dateFns.parse(str, TWENTY_FOUR_HOUR_FORMATTER, referenceDate);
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
		return Timespan._convertDateTo12HourString(this.start);
	}

	/** @example "4:32 PM" */
	get endTimeString(): TimeString12HourSchema {
		return Timespan._convertDateTo12HourString(this.end);
	}

	/** @example "11:04 AM - 4:32 PM" */
	get timeSpanString(): `${TimeString12HourSchema} - ${TimeString12HourSchema}` {
		return `${this.startTimeString} - ${this.endTimeString}`;
	}

	get startDay(): DayOfWeekSchema {
		return v.parse(
			DayOfWeekSchema,
			dateFns.format(this.start, DAY_OF_WEEK_FORMATTER),
		);
	}

	get endDay(): DayOfWeekSchema {
		return v.parse(
			DayOfWeekSchema,
			dateFns.format(this.end, DAY_OF_WEEK_FORMATTER),
		);
	}
}

/** An optimized (?) collection of timespans */
export class TimespanCollection {
	private _timespans: Timespan[] = [];

	constructor() {
		return createMutable(this);
	}

	addTimespan(
		arg:
			| { type: "timespan"; timespan: Timespan }
			| ConstructorParameters<typeof Timespan>[0],
	) {
		const timespan = arg.type === "timespan" ? arg.timespan : new Timespan(arg);

		this._timespans.push(timespan);
	}

	/** Removes any timespans that match the argument data */
	removeTimespans(
		arg:
			| { type: "id"; id: string }
			| { type: "start"; start: Date }
			| { type: "end"; end: Date }
			| { type: "startAndEnd"; start: Date; end: Date }
			| { type: "startDay"; day: DayOfWeekSchema }
			| { type: "endDay"; day: DayOfWeekSchema }
			| { type: "startAndEndDay"; day: DayOfWeekSchema },
	): void {
		switch (arg.type) {
			case "id": {
				this._timespans = this._timespans.filter((val) => val.id !== arg.id);

				break;
			}
			case "start": {
				this._timespans = this._timespans.filter(
					(val) => val.start.getTime() !== arg.start.getTime(),
				);

				break;
			}
			case "end": {
				this._timespans = this._timespans.filter(
					(val) => val.end.getTime() !== arg.end.getTime(),
				);
				break;
			}
			case "startAndEnd": {
				this._timespans = this._timespans.filter(
					(val) =>
						val.start.getTime() !== arg.start.getTime() &&
						val.end.getTime() !== arg.start.getTime(),
				);
				break;
			}
			case "startDay": {
				this._timespans = this._timespans.filter(
					(val) => val.startDay !== arg.day,
				);

				break;
			}
			case "endDay": {
				this._timespans = this._timespans.filter(
					(val) => val.endDay !== arg.day,
				);

				break;
			}
			case "startAndEndDay": {
				this._timespans = this._timespans.filter(
					(val) => val.startDay !== arg.day && val.endDay !== arg.day,
				);
				break;
			}
		}
	}

	getTimespans(
		arg:
			| { type: "id"; id: string }
			| { type: "start"; start: Date }
			| { type: "end"; end: Date }
			| { type: "startAndEnd"; start: Date; end: Date }
			| { type: "startDay"; day: DayOfWeekSchema }
			| { type: "endDay"; day: DayOfWeekSchema }
			| { type: "startAndEndDay"; day: DayOfWeekSchema },
	): ReadonlyArray<Timespan> {
		switch (arg.type) {
			case "id": {
				return this._timespans.filter((val) => val.id === arg.id);
			}
			case "start": {
				return this._timespans.filter(
					(val) => val.start.getTime() === arg.start.getTime(),
				);
			}
			case "end": {
				return this._timespans.filter(
					(val) => val.end.getTime() === arg.end.getTime(),
				);
			}
			case "startAndEnd": {
				return this._timespans.filter(
					(val) =>
						val.start.getTime() === arg.start.getTime() &&
						val.end.getTime() === arg.start.getTime(),
				);
			}
			case "startDay": {
				return this._timespans.filter((val) => val.startDay === arg.day);
			}
			case "endDay": {
				return this._timespans.filter((val) => val.endDay === arg.day);
			}
			case "startAndEndDay": {
				return this._timespans.filter(
					(val) => val.startDay === arg.day && val.endDay === arg.day,
				);
			}
		}
	}
}

type TimespanArray = ReadonlyArray<Timespan>;

export type TimespansInADay = Readonly<Record<DayOfWeekSchema, TimespanArray>>;
