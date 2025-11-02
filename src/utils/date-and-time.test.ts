import { describe, expect, it } from "vitest";
import type {
	DayOfWeekSchema,
	MonthOfYearSchema,
	TimeString12HourSchema,
} from "~/models/timespan";
import * as dateAndTime from "./date-and-time";

const JANUARY_1ST_1970_THURSDAY: Readonly<Date> = new Date(0);

describe("Time", () => {
	it("should properly format dates into a 12-hour representation", () => {
		const _0100 = new Date(JANUARY_1ST_1970_THURSDAY);

		expect(
			dateAndTime.convertDateTo12HourString(_0100),
		).toBe<TimeString12HourSchema>("01:00 AM");

		const _1500 = new Date(
			JANUARY_1ST_1970_THURSDAY.valueOf() + 1000 * 60 * 60 * 14,
		);

		expect(
			dateAndTime.convertDateTo12HourString(_1500),
		).toBe<TimeString12HourSchema>("03:00 PM");

		const _2120 = new Date(
			JANUARY_1ST_1970_THURSDAY.valueOf() + 1000 * 60 * 60 * (20 + 20 / 60),
		);

		expect(
			dateAndTime.convertDateTo12HourString(_2120),
		).toBe<TimeString12HourSchema>("09:20 PM");
	});

	it("should properly convert 24-hour strings into dates", () => {
		const date = new Date(JANUARY_1ST_1970_THURSDAY);

		expect(
			dateAndTime.convert24HourStringToDate("05:00", date).valueOf(),
		).toBe<number>(date.valueOf() + 1000 * 60 * 60 * 4);

		expect(
			dateAndTime.convert24HourStringToDate("08:13", date).valueOf(),
		).toBe<number>(date.valueOf() + 1000 * 60 * 60 * (7 + 13 / 60));

		expect(
			dateAndTime.convert24HourStringToDate("21:50", date).valueOf(),
		).toBe<number>(date.valueOf() + 1000 * 60 * 60 * (20 + 50 / 60));
	});
});

describe("Day", () => {
	it("should properly format dates into days of the week", () => {
		const dayInMilliseconds = 1000 * 60 * 60 * 24;

		const thursday = new Date(JANUARY_1ST_1970_THURSDAY);

		expect(dateAndTime.convertDateToDayOfWeek(thursday)).toBe<DayOfWeekSchema>(
			"Thursday",
		);

		const friday = new Date(thursday.valueOf() + dayInMilliseconds);

		expect(dateAndTime.convertDateToDayOfWeek(friday)).toBe<DayOfWeekSchema>(
			"Friday",
		);

		const monday = new Date(friday.valueOf() + dayInMilliseconds * 3);

		expect(dateAndTime.convertDateToDayOfWeek(monday)).toBe<DayOfWeekSchema>(
			"Monday",
		);
	});

	it("should properly format dates into days of the month", () => {
		const dayInMilliseconds = 1000 * 60 * 60 * 24;

		const first = new Date(JANUARY_1ST_1970_THURSDAY);

		expect(dateAndTime.convertDateToDayOfMonth(first)).toBe("1");

		const second = new Date(first.valueOf() + dayInMilliseconds);

		expect(dateAndTime.convertDateToDayOfMonth(second)).toBe("2");

		const fifth = new Date(second.valueOf() + dayInMilliseconds * 3);

		expect(dateAndTime.convertDateToDayOfMonth(fifth)).toBe("5");
	});
});

describe("Month", () => {
	it("should format dates into their month within their year", () => {
		const date = new Date(JANUARY_1ST_1970_THURSDAY);

		expect(dateAndTime.convertDateToMonthOfYear(date)).toBe<MonthOfYearSchema>(
			"January",
		);

		expect(
			dateAndTime.convertDateToMonthOfYear(
				new Date(date.valueOf() + 1000 * 60 * 60 * 24 * 31),
			),
		).toBe<MonthOfYearSchema>("February");

		expect(
			dateAndTime.convertDateToMonthOfYear(
				new Date(date.valueOf() + 1000 * 60 * 60 * 24 * 31 * 4),
			),
		).toBe<MonthOfYearSchema>("May");
	});
});

describe("Year", () => {
	it("should properly convert a pseudo-date object into a date", () => {
		expect(
			dateAndTime
				.convertCalendarMonthOnSelectDayDateDataToDate({
					day: 21,
					month: 3,
					year: 1982,
				})
				.toDateString(),
		).toBe("Sun Mar 21 1982");
	});
});
