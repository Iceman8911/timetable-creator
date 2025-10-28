/// <reference types="@solidjs/start/env" />

import type {
	CalendarDateProps,
	CalendarMonthProps,
	CalendarMultiProps,
	CalendarRangeProps,
} from "cally";

type MapEvents<T> = {
	[K in keyof T as K extends `on${infer E}` ? `on${Lowercase<E>}` : K]: T[K];
};

declare module "solid-js" {
	namespace JSX {
		interface IntrinsicElements {
			"calendar-month": MapEvents<CalendarMonthProps> &
				JSX.HTMLAttributes<HTMLElement>;
			"calendar-range": MapEvents<CalendarRangeProps> &
				JSX.HTMLAttributes<HTMLElement>;
			"calendar-date": MapEvents<CalendarDateProps> &
				JSX.HTMLAttributes<HTMLElement>;
			"calendar-multi": MapEvents<CalendarMultiProps> &
				JSX.HTMLAttributes<HTMLElement>;
		}
	}
}
