import { createMemo, createSignal, onMount } from "solid-js";
import ActivitySummary from "~/components/index/activity";
import MonthTimespanAndCalendarDisplay from "~/components/index/timespan";
import GenerateTimetableButton from "~/components/index/timetable";
import { gActivityCollections, gTimespanCollections } from "~/shared/variables";
import RocketIcon from "lucide-solid/icons/rocket";
import SparklesIcon from "lucide-solid/icons/sparkles";
import XIcon from "lucide-solid/icons/x";

export default function Home() {
	const hasActivities = createMemo(() => Array.from(gActivityCollections.values).length > 0);
	const hasTimespans = createMemo(() => Array.from(gTimespanCollections.values).length > 0);
	const canGenerateTimetable = createMemo(() => hasActivities() && hasTimespans());

	const [showWelcomeBanner, setShowWelcomeBanner] = createSignal(false);

	onMount(() => {
		const hasSeenWelcome = localStorage.getItem("hasSeenWelcome");
		if (!hasSeenWelcome && !hasActivities() && !hasTimespans()) {
			setShowWelcomeBanner(true);
		}
	});

	const dismissWelcomeBanner = () => {
		setShowWelcomeBanner(false);
		localStorage.setItem("hasSeenWelcome", "true");
	};

	return (
		<div class="container mx-auto h-full max-w-7xl p-4 sm:p-6">
			{/* Welcome Banner - only show once on first visit */}
			{showWelcomeBanner() && (
				<div class="alert alert-info mb-6 relative">
					<button
						type="button"
						class="btn btn-ghost btn-circle btn-sm absolute top-2 right-2"
						onClick={dismissWelcomeBanner}
						aria-label="Dismiss welcome message"
					>
						<XIcon class="size-4" />
					</button>
					<RocketIcon class="size-6 shrink-0" />
					<div class="flex-1">
						<h3 class="font-bold">Welcome to Timetable Creator!</h3>
						<p class="text-sm">
							Get started by adding your free time slots in the calendar and creating
							activities you want to schedule. Then generate your optimized timetable!
						</p>
						<div class="mt-2 flex flex-wrap gap-2">
							<a href="/help" class="btn btn-primary btn-xs">
								Quick Tutorial
							</a>
							<a href="/about" class="btn btn-ghost btn-xs">
								Learn More
							</a>
						</div>
					</div>
				</div>
			)}

			<div class="grid h-fit grid-cols-1 gap-4 lg:grid-cols-2 xl:gap-6">
				{/* Left Column - Activities */}
				<div class="flex flex-col">
					<ActivitySummary class="flex-1" />
				</div>

				{/* Right Column - Calendar & Timespans */}
				<div class="flex flex-col">
					<MonthTimespanAndCalendarDisplay class="flex-1" />
				</div>
			</div>

			{/* Generate Button Section */}
			<div class="mt-6 flex flex-col items-center gap-3">
				{canGenerateTimetable() ? (
					<div class="alert alert-success w-full max-w-2xl">
						<SparklesIcon class="size-5 shrink-0" />
						<span class="text-sm">
							You're all set! Click below to generate your optimized timetable.
						</span>
					</div>
				) : (
					<div class="alert alert-warning w-full max-w-2xl">
						<SparklesIcon class="size-5 shrink-0" />
						<span class="text-sm">
							{!hasActivities() && !hasTimespans()
								? "Add activities and timespans to get started"
								: !hasActivities()
									? "Add at least one activity to generate a timetable"
									: "Add at least one timespan to generate a timetable"}
						</span>
					</div>
				)}

				<GenerateTimetableButton
					class="btn-lg w-full max-w-md"
					type="global"
				/>
			</div>
		</div>
	);
}
