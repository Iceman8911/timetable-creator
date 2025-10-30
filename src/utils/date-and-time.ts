import * as dateFns from "date-fns";
import * as v from "valibot";
import type { CalenderMonthPropsSchema } from "~/models/cally";
import { DayOfWeekSchema } from "~/models/timespan";
import { DAY_OF_WEEK_FORMATTER } from "~/shared/constants";

const YEAR_MONTH_DAY_FORMATTER = "y M d";

export function convertDateToDayOfWeek(date: Date): DayOfWeekSchema {
	return v.parse(DayOfWeekSchema, dateFns.format(date, DAY_OF_WEEK_FORMATTER));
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
