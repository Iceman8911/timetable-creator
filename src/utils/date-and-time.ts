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

const YEAR_MONTH_DAY_FORMATTER = "y M d";

export function convertDateToDayOfWeek(date: Date): DayOfWeekSchema {
	return v.parse(
		DayOfWeekSchema,
		dateFns.format(date, DATE_FNS_FORMATTER.DAY_OF_WEEK),
	);
}

export function convertCalendarMonthOnSelectDayDateDataToDate(
	data: CalenderMonthPropsSchema,
): Date {
	return dateFns.parse(
		`${data.year} ${data.month} ${data.day}`,
		YEAR_MONTH_DAY_FORMATTER,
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

export function convertDateToMonthOfYear(date: Date): MonthOfYearSchema{
  return v.parse(
			MonthOfYearSchema,
			dateFns.format(date, DATE_FNS_FORMATTER.MONTH_OF_YEAR),
		)
}
