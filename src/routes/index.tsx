import ActivitySummary from "~/components/index/activity";
import MonthTimespanAndCalendarDisplay from "~/components/index/timespan";
import GenerateTimetableButton from "~/components/index/timetable";

export default function Home() {
	return (
		<div class="grid size-full grid-cols-1 grid-rows-[1fr_1fr_2.25rem] gap-4 p-4 sm:grid-cols-10">
			<ActivitySummary class="row-span-1 sm:col-span-5 sm:row-span-2 md:col-span-6" />

			<MonthTimespanAndCalendarDisplay class="row-span-1 w-fit justify-self-center sm:col-span-5 sm:row-span-2 md:col-span-4" />

			<GenerateTimetableButton
				class="w-2xs place-self-center sm:col-span-full"
				type="global"
			/>
		</div>
	);
}
