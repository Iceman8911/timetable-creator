/** biome-ignore-all lint/correctness/noConstructorReturn: <For reactivity in solidjs> */
import { ReactiveMap } from "@solid-primitives/map";
import * as dateFns from "date-fns";
import { createMutable } from "solid-js/store";
import * as v from "valibot";
import { DATE_FNS_FORMATTER } from "~/shared/constants";
import {
	convertDateToDayOfWeek,
	convertDateToMonthOfYear,
} from "~/utils/date-and-time";
import { getRandomUUID } from "~/utils/random";
import type { OccurenceFrequencySchema } from "./shared";

export type TimeRange = {
	start: Date;
	end: Date;
};

const {
	DAY_OF_WEEK: DAY_OF_WEEK_FORMATTER,
	DAY_OF_MONTH: DAY_OF_MONTH_FORMATTER,
} = DATE_FNS_FORMATTER;

/** `00:00` */
const MIN_TIMESPAN_TIME_VALUE = 0;
/** 11:59 */
const MIDPOINT_TIMESPAN_TIME_VALUE = 720;
/** `23:59` */
const MAX_TIMESPAN_TIME_VALUE = 1439;
/**
 *  Captures: [full match, hours, minutes, AM/PM]
 *
 * Example: "11:32 AM" → ["11:32 AM", "11", "32", "AM"]
 */
const TWELVE_HOUR_STRING_EXTRACTOR_REGEX = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i;
/**
 * Captures: [full match, hours, minutes]
 *
 * Example: "23:43" → ["23:43", "23", "43"]
 */
const TWENTY_FOUR_HOUR_STRING_EXTRACTOR_REGEX = /^(\d{1,2}):(\d{2})$/;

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

export const TimespanTimeValueSchema = v.pipe(
	v.number(),
	v.toMinValue(MIN_TIMESPAN_TIME_VALUE),
	v.toMaxValue(MAX_TIMESPAN_TIME_VALUE),
	v.brand("timespanTimeValue"),
);
export type TimespanTimeValueSchema = v.InferOutput<
	typeof TimespanTimeValueSchema
>;

function convert12HourStringToTimespanTimeValue(
	twelveHourString: TimeString12HourSchema,
): TimespanTimeValueSchema {
	const [, hoursString = "0", minutesString = "0", amOrPm = "AM"] =
		twelveHourString.match(TWELVE_HOUR_STRING_EXTRACTOR_REGEX) ?? [];

	let hours = Number(hoursString);
	const minutes = Number(minutesString);

	// Handle 12-hour format edge cases
	if (amOrPm === "AM") {
		// 12:xx AM should be 0:xx (midnight hour)
		if (hours === 12) {
			hours = 0;
		}
	} else {
		// 12:xx PM stays as 12:xx, other PM times add 12 hours
		if (hours !== 12) {
			hours += 12;
		}
	}

	return v.parse(TimespanTimeValueSchema, hours * 60 + minutes);
}

function convert24HourStringToTimespanTimeValue(
	twentyFourHourString: TimeString24HourSchema,
): TimespanTimeValueSchema {
	const [, hoursString = "0", minutesString = "0"] =
		twentyFourHourString.match(TWENTY_FOUR_HOUR_STRING_EXTRACTOR_REGEX) ?? [];

	return v.parse(
		TimespanTimeValueSchema,
		Number(hoursString) * 60 + Number(minutesString),
	);
}

function padNumber(number: number): string {
	return `${number}`.padStart(2, "0");
}

function convertTimespanTimeValueTo12HourString(
	val: TimespanTimeValueSchema,
): TimeString12HourSchema {
	const rawHours = Math.floor(val / 60);
	const minutes = val % 60;

	const arePmHours = rawHours >= 12;

	const processedHours = arePmHours ? rawHours - 12 : rawHours;

	return v.parse(
		TimeString12HourSchema,
		`${processedHours === 0 ? 12 : padNumber(processedHours)}:${padNumber(minutes)} ${arePmHours ? "PM" : "AM"}`,
	);
}

function convertTimespanTimeValueTo24HourString(
	val: TimespanTimeValueSchema,
): TimeString24HourSchema {
	return v.parse(
		TimeString24HourSchema,
		`${padNumber(Math.floor(val / 60))}:${padNumber(val % 60)}`,
	);
}

/** A period of time within the same day, e.g. From 9pm till 11pm.
 *
 * Uses 12-hour strings for consistency but can be initialized from 24-hour strings that time inputs produce.
 */
export class Timespan {
	readonly id: string = getRandomUUID();

	/** Used with `refDate` to determine how often this timespan will occur. */
	readonly freq: OccurenceFrequencySchema;

	/** The reference date for the timespan.
	 *
	 * Used with `freq` to determine what day this timespan will occur.
	 *
	 * Usually the date the timespan with.
	 */
	readonly refDate: Date;

	/** When the timespan starts */
	readonly start: TimespanTimeValueSchema;

	/** When the timespan ends */
	readonly end: TimespanTimeValueSchema;

	constructor(
		arg: (
			| {
					type: "number";
					start: TimespanTimeValueSchema;
					end: TimespanTimeValueSchema;
			  }
			| {
					type: "12hr";
					start: TimeString12HourSchema;
					end: TimeString12HourSchema;
			  }
			| {
					type: "24hr";
					start: TimeString24HourSchema;
					end: TimeString24HourSchema;
			  }
		) & {
			refDate: Date;
			freq: OccurenceFrequencySchema;
		},
	) {
		switch (arg.type) {
			case "12hr": {
				this.start = convert12HourStringToTimespanTimeValue(arg.start);
				this.end = convert12HourStringToTimespanTimeValue(arg.end);

				break;
			}

			case "24hr": {
				this.start = convert24HourStringToTimespanTimeValue(arg.start);
				this.end = convert24HourStringToTimespanTimeValue(arg.end);

				break;
			}

			case "number": {
				this.start = arg.start;
				this.end = arg.end;

				break;
			}
		}

		this.refDate = arg.refDate;
		this.freq = arg.freq;

		return createMutable(this);
	}

	/** In milliseconds */
	get duration(): number {
		return (this.end - this.start) * 60 * 1000;
	}

	/** @example "11:04 AM" */
	get startTimeString(): TimeString12HourSchema {
		return convertTimespanTimeValueTo12HourString(this.start);
	}

	/** @example "4:32 PM" */
	get endTimeString(): TimeString12HourSchema {
		return convertTimespanTimeValueTo12HourString(this.end);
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
		return convertDateToMonthOfYear(this.refDate);
	}

	/** Determines if the timespan is eligible to occur on a given day */
	occursOn(date: Date): boolean {
		switch (this.freq) {
			// Only occurs on the day it was created
			case "once": {
				return dateFns.isSameDay(this.refDate, date);
			}

			// Occurs everyday
			case "daily": {
				return true;
			}

			// occurs on the same day, every week
			case "weekly": {
				return (
					convertDateToDayOfWeek(this.refDate) === convertDateToDayOfWeek(date)
				);
			}

			// occurs on the same day, every month
			case "monthly": {
				const refDay = this.refDate.getDate();
				const targetDate = dateFns.setDate(date, refDay);

				// Check if setting the reference day creates a valid date in the target month
				// If not, date-fns will automatically adjust to the last valid day
				return dateFns.isSameDay(targetDate, date);
			}

			// occurs on the same day, every year
			case "yearly": {
				const refMonth = this.refDate.getMonth();
				const refDay = this.refDate.getDate();

				// Handle Feb 29 on non-leap years
				if (refMonth === 1 && refDay === 29 && !dateFns.isLeapYear(date)) {
					return date.getMonth() === 1 && date.getDate() === 28;
				}

				return date.getMonth() === refMonth && date.getDate() === refDay;
			}
		}

		return false;
	}

	/** Determines if the timespan will occur on the days within the given period inclusively */
	occursWithin(start: Date, end: Date): boolean {
		// Early exit for invalid ranges
		if (dateFns.isAfter(start, end)) return false;

		switch (this.freq) {
			case "once": {
				// Just check if refDate is within the range
				return dateFns.isWithinInterval(this.refDate, { end, start });
			}

			case "daily": {
				return true;
			}

			case "weekly": {
				// Check if any week in the range contains our target day
				const refDayOfWeek = this.refDate.getDay();

				// Find the first occurrence of our target day within the range
				let checkDate = start;
				while (
					checkDate.getDay() !== refDayOfWeek &&
					dateFns.isBefore(checkDate, end)
				) {
					checkDate = dateFns.addDays(checkDate, 1);
				}

				// If we found our day within the range, it occurs
				return (
					checkDate.getDay() === refDayOfWeek &&
					!dateFns.isAfter(checkDate, end)
				);
			}

			case "monthly": {
				// Iterate through months instead of days
				const refDay = this.refDate.getDate();
				let checkDate = dateFns.startOfMonth(start);

				while (!dateFns.isAfter(checkDate, end)) {
					const targetDate = dateFns.setDate(checkDate, refDay);

					if (
						dateFns.isWithinInterval(targetDate, { end, start }) &&
						dateFns.isSameDay(targetDate, dateFns.setDate(checkDate, refDay))
					) {
						return true;
					}

					checkDate = dateFns.addMonths(checkDate, 1);
				}

				return false;
			}

			case "yearly": {
				// Iterate through years instead of days
				const refMonth = this.refDate.getMonth();
				const refDay = this.refDate.getDate();
				let checkYear = start.getFullYear();
				const endYear = end.getFullYear();

				while (checkYear <= endYear) {
					let targetDate = new Date(checkYear, refMonth, refDay);

					// Handle Feb 29 on non-leap years
					if (
						refMonth === 1 &&
						refDay === 29 &&
						!dateFns.isLeapYear(targetDate)
					) {
						targetDate = new Date(checkYear, 1, 28);
					}

					if (dateFns.isWithinInterval(targetDate, { end, start })) {
						return true;
					}

					checkYear++;
				}

				return false;
			}

			default: {
				return dateFns
					.eachDayOfInterval({ end, start })
					.some((date) => this.occursOn(date));
			}
		}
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
			| {
					type: "id";
					id: string;
			  }
			| ({ type: "12hour" } & (
					| { start: TimeString12HourSchema }
					| { end: TimeString12HourSchema }
					| { start: TimeString12HourSchema; end: TimeString12HourSchema }
			  ))
			| ({ type: "24hour" } & (
					| { start: TimeString24HourSchema }
					| { end: TimeString24HourSchema }
					| { start: TimeString24HourSchema; end: TimeString24HourSchema }
			  ))
			| { type: "occursOn"; date: Date }
			| {
					/** Returns all possible timespans within the given date range.
					 *
					 * TODO: Add support for specifying time periods instead of deafulting to including the entire day (?)
					 */
					type: "range";
					start: Date;
					end: Date;
			  },
	): IteratorObject<Timespan> {
		switch (arg.type) {
			case "id": {
				const possibleTimespan = this._timespans.get(arg.id);

				return Iterator.from(possibleTimespan ? [possibleTimespan] : []);
			}
			case "12hour": {
				const startTime = "start" in arg ? arg.start : null;
				const endTime = "end" in arg ? arg.end : null;

				return this.values.filter(
					(val) =>
						(startTime != null
							? val.start === convert12HourStringToTimespanTimeValue(startTime)
							: true) &&
						(endTime != null
							? val.end === convert12HourStringToTimespanTimeValue(endTime)
							: true),
				);
			}
			case "24hour": {
				const startTime = "start" in arg ? arg.start : null;
				const endTime = "end" in arg ? arg.end : null;

				return this.values.filter(
					(val) =>
						(startTime != null
							? val.start === convert24HourStringToTimespanTimeValue(startTime)
							: true) &&
						(endTime != null
							? val.end === convert24HourStringToTimespanTimeValue(endTime)
							: true),
				);
			}

			case "occursOn": {
				return this.values.filter((val) => val.occursOn(arg.date));
			}

			case "range": {
				return this.values.filter((val) =>
					val.occursWithin(arg.start, arg.end),
				);
			}
		}
	}
}

type TimespanArray = ReadonlyArray<Timespan>;

export type TimespansInADay = Readonly<Record<DayOfWeekSchema, TimespanArray>>;
