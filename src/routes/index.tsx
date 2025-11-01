import ActivitySummary from "~/components/index/activity";
import MonthTimespanAndCalendarDisplay from "~/components/index/timespan";

export default function Home() {
	return (
		<div class="grid size-full grid-cols-1 sm:grid-cols-10 gap-4 p-4">
		  <ActivitySummary class="sm:col-span-5 md:col-span-6"/>

			<MonthTimespanAndCalendarDisplay class="justify-self-center w-fit sm:col-span-5 md:col-span-4" />
		</div>
	);
}
