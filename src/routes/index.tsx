import ActivitySummary from "~/components/index/activity";
import MonthTimespanAndCalendarDisplay from "~/components/index/timespan";

export default function Home() {
	return (
		<div class="grid size-full grid-cols-1 gap-4 p-4 sm:grid-cols-10">
			<ActivitySummary class="sm:col-span-5 md:col-span-6" />

			<MonthTimespanAndCalendarDisplay class="w-fit justify-self-center sm:col-span-5 md:col-span-4" />
		</div>
	);
}
