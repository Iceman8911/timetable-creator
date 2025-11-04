import * as dateFns from "date-fns";
import * as v from "valibot";
import type { CalenderMonthPropsSchema } from "~/models/cally";
import {
	DayOfWeekSchema,
	MonthOfYearSchema,
	TimeString12HourSchema,
	type TimeString24HourSchema,
} from "~/models/timespan";
import { DATE_FNS_FORMATTER } from "~/shared/constants";

export function convertDateToDayOfWeek(date: Date): DayOfWeekSchema {
	return v.parse(
		DayOfWeekSchema,
		dateFns.format(date, DATE_FNS_FORMATTER.DAY_OF_WEEK),
	);
}

export function convertDateToDayOfMonth(date: Date): `${number}` {
	return `${Number(dateFns.format(date, DATE_FNS_FORMATTER.DAY_OF_MONTH))}`;
}

export function convertDateToDayOfYear(date: Date): `${number}` {
	return `${Number(dateFns.format(date, DATE_FNS_FORMATTER.DAY_OF_YEAR))}`;
}

export function convertCalendarMonthOnSelectDayDateDataToDate(
	data: CalenderMonthPropsSchema,
): Date {
	return dateFns.parse(
		`${data.year} ${data.month} ${data.day}`,
		DATE_FNS_FORMATTER.YEAR_MONTH_DAY,
		new Date(0),
	);
}

export function convertDateTo12HourString(date: Date): TimeString12HourSchema {
	return v.parse(
		TimeString12HourSchema,
		dateFns.format(date, DATE_FNS_FORMATTER.TWELVE_HOUR),
	);
}

export function convert24HourStringToDate(
	str: TimeString24HourSchema,
	referenceDate: Date,
): Date {
	return dateFns.parse(str, DATE_FNS_FORMATTER.TWENTY_FOUR_HOUR, referenceDate);
}

export function convertDateToMonthOfYear(date: Date): MonthOfYearSchema {
	return v.parse(
		MonthOfYearSchema,
		dateFns.format(date, DATE_FNS_FORMATTER.MONTH_OF_YEAR),
	);
}
