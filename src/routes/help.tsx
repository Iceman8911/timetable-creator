import { createSignal, For, Show } from "solid-js";
import BookOpenIcon from "lucide-solid/icons/book-open";
import PlayCircleIcon from "lucide-solid/icons/play-circle";
import AlertCircleIcon from "lucide-solid/icons/alert-circle";
import CheckCircleIcon from "lucide-solid/icons/check-circle";
import ChevronDownIcon from "lucide-solid/icons/chevron-down";
import CalendarIcon from "lucide-solid/icons/calendar";
import TargetIcon from "lucide-solid/icons/target";
import SettingsIcon from "lucide-solid/icons/settings";
import SparklesIcon from "lucide-solid/icons/sparkles";
import ClockIcon from "lucide-solid/icons/clock";
import SaveIcon from "lucide-solid/icons/save";

type FAQItem = {
	question: string;
	answer: string;
};

type TutorialStep = {
	title: string;
	description: string;
	icon: string;
};

export default function Help() {
	const [expandedFAQ, setExpandedFAQ] = createSignal<number | null>(null);

	const faqs: FAQItem[] = [
		{
			question: "How do I create my first timetable?",
			answer:
				"Start by adding your free time slots using the calendar. Click on a day, then add timespans showing when you're available. Next, add activities you want to schedule with the 'Add Activity' button. Finally, click 'Generate Timetable' to create your schedule.",
		},
		{
			question: "What's the difference between minimum and maximum time?",
			answer:
				"Minimum time is the least amount of time an activity needs (e.g., 'Reading should take at least 30 minutes'). Maximum time is the most time it can take (e.g., 'Gaming should take at most 2 hours'). The scheduler will allocate time between these bounds based on priority and available time.",
		},
		{
			question: "How do activity priorities work?",
			answer:
				"Priority determines the order in which activities are scheduled. 'Highest' priority activities are allocated first and get the best time slots. If there isn't enough time for all activities, lower priority ones may be excluded. Priorities range from Lowest → Low → Normal → High → Highest.",
		},
		{
			question: "Can I use percentages instead of fixed time?",
			answer:
				"Yes! When setting minimum or maximum time, you can choose 'Total Time Ratio' instead of 'Raw Time'. For example, setting 15% means the activity will take 15% of your total available time, which automatically scales with your schedule.",
		},
		{
			question: "What does 'Preferred Time of Day' do?",
			answer:
				"This tells the scheduler when you'd prefer to do an activity. For example, if you set 'Morning' for exercise, the scheduler will try to place it in morning time slots (8 AM - 12 PM) when possible. Options include Early Morning, Morning, Afternoon, Evening, Night, Late Night, or Any Time.",
		},
		{
			question: "How do recurring timespans work?",
			answer:
				"When you create a timespan, you can set its frequency. 'Once' means it only occurs on that specific day. 'Daily' means it occurs every day. 'Weekly' means it recurs on the same day each week. 'Monthly' and 'Yearly' work similarly for those intervals.",
		},
		{
			question: "What are activity tags for?",
			answer:
				"Tags help you organize and categorize your activities. You can add custom tags like 'work', 'health', 'learning', or 'hobby'. This helps you visualize and balance different areas of your life when reviewing your schedule.",
		},
		{
			question: "Why are some activities marked as 'Unallocated'?",
			answer:
				"Activities become unallocated when there isn't enough time to fit them while respecting their minimum time requirements. This usually happens when you have too many activities or their minimum times exceed your available time. Try reducing minimum times, removing lower priority activities, or adding more free time.",
		},
		{
			question: "Can I edit a generated timetable?",
			answer:
				"Currently, timetables are generated based on your activities and timespans. To adjust a timetable, modify your activities (change priorities, time constraints, or preferences) or adjust your available timespans, then regenerate the timetable.",
		},
		{
			question: "How do I save my timetables?",
			answer:
				"Generated timetables are automatically saved to your History page. You can access them anytime from the History section in the navigation menu. Note that data is stored locally in your browser.",
		},
	];

	const tutorialSteps: TutorialStep[] = [
		{
			title: "Set Your Free Time",
			description:
				"Click on any day in the calendar to select it. Then add timespans showing when you're free (e.g., 2:00 PM - 5:00 PM). You can set these to repeat daily, weekly, or monthly.",
			icon: "calendar",
		},
		{
			title: "Add Your Activities",
			description:
				"Click 'Add Activity' and describe what you want to do. Set a priority (how important it is), minimum/maximum time, and any preferences for when it should happen.",
			icon: "target",
		},
		{
			title: "Configure Activity Details",
			description:
				"For each activity, you can specify preferred days (e.g., only on weekends), preferred time of day (morning, evening, etc.), and add tags for organization.",
			icon: "settings",
		},
		{
			title: "Generate Your Timetable",
			description:
				"Click 'Generate Timetable', select your date range (from when to when), and let the algorithm create an optimized schedule for you.",
			icon: "sparkles",
		},
		{
			title: "Review Results",
			description:
				"Check your generated timetable to see when each activity is scheduled. Review allocated times, unused time, and any unallocated activities.",
			icon: "clock",
		},
		{
			title: "Save & Iterate",
			description:
				"Your timetable is automatically saved to History. If you want to adjust it, modify your activities or timespans and generate a new version.",
			icon: "save",
		},
	];

	const toggleFAQ = (index: number) => {
		setExpandedFAQ(expandedFAQ() === index ? null : index);
	};

	return (
		<div class="container mx-auto max-w-5xl p-4 sm:p-6 lg:p-8">
			<div class="space-y-6">
				{/* Header */}
				<div class="text-center">
					<h1 class="mb-4 text-4xl font-bold text-primary">Help & Tutorials</h1>
					<p class="text-lg text-base-content/70">
						Everything you need to master Timetable Creator
					</p>
				</div>

				{/* Quick Start Guide */}
				<div class="card bg-base-200 shadow-xl">
					<div class="card-body">
						<h2 class="card-title mb-4">
							<PlayCircleIcon class="size-6 text-success" />
							Quick Start Guide
						</h2>

						<div class="space-y-6">
							<For each={tutorialSteps}>
								{(step, index) => {
									const IconComponent = () => {
										switch (step.icon) {
											case "calendar": return <CalendarIcon class="size-6" />;
											case "target": return <TargetIcon class="size-6" />;
											case "settings": return <SettingsIcon class="size-6" />;
											case "sparkles": return <SparklesIcon class="size-6" />;
											case "clock": return <ClockIcon class="size-6" />;
											case "save": return <SaveIcon class="size-6" />;
											default: return null;
										}
									};
									return (
										<div class="flex gap-4">
											<div class="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
												<IconComponent />
											</div>
											<div class="flex-1">
												<div class="flex items-center gap-2">
													<span class="badge badge-primary badge-sm">
														Step {index() + 1}
													</span>
													<h3 class="font-semibold">{step.title}</h3>
												</div>
												<p class="mt-1 text-sm text-base-content/70">
													{step.description}
												</p>
											</div>
										</div>
									);
								}}
							</For>
						</div>
					</div>
				</div>

				{/* Tips & Best Practices */}
				<div class="card bg-base-200 shadow-xl">
					<div class="card-body">
						<h2 class="card-title mb-4">
							<CheckCircleIcon class="size-6 text-info" />
							Tips & Best Practices
						</h2>

						<div class="space-y-3">
							<div class="alert alert-info">
								<AlertCircleIcon class="size-5 shrink-0" />
								<div class="text-sm">
									<strong>Start Simple:</strong> Begin with just a few activities and
									timespans. You can always add more as you get comfortable with the
									system.
								</div>
							</div>

							<div class="alert alert-success">
								<CheckCircleIcon class="size-5 shrink-0" />
								<div class="text-sm">
									<strong>Be Realistic:</strong> Set minimum times that you can
									actually commit to. It's better to underpromise and overdeliver.
								</div>
							</div>

							<div class="alert alert-warning">
								<AlertCircleIcon class="size-5 shrink-0" />
								<div class="text-sm">
									<strong>Use Priorities Wisely:</strong> Not everything can be
									highest priority. Reserve 'Highest' for truly essential activities.
								</div>
							</div>

							<div class="alert alert-info">
								<AlertCircleIcon class="size-5 shrink-0" />
								<div class="text-sm">
									<strong>Leverage Preferences:</strong> Setting preferred days and
									times helps create a schedule that feels natural and sustainable.
								</div>
							</div>

							<div class="alert alert-success">
								<CheckCircleIcon class="size-5 shrink-0" />
								<div class="text-sm">
									<strong>Review & Adjust:</strong> After generating a timetable,
									review it critically. If something doesn't feel right, adjust your
									constraints and regenerate.
								</div>
							</div>

							<div class="alert alert-warning">
								<AlertCircleIcon class="size-5 shrink-0" />
								<div class="text-sm">
									<strong>Leave Buffer Time:</strong> Don't fill every minute. Leaving
									some unused time gives you flexibility and prevents burnout.
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* Frequently Asked Questions */}
				<div class="card bg-base-200 shadow-xl">
					<div class="card-body">
						<h2 class="card-title mb-4">
							<BookOpenIcon class="size-6 text-secondary" />
							Frequently Asked Questions
						</h2>

						<div class="space-y-2">
							<For each={faqs}>
								{(faq, index) => (
									<div class="collapse collapse-plus bg-base-300">
										<input
											type="checkbox"
											checked={expandedFAQ() === index()}
											onChange={() => toggleFAQ(index())}
										/>
										<div class="collapse-title font-medium">
											{faq.question}
										</div>
										<div class="collapse-content">
											<p class="text-base-content/70">{faq.answer}</p>
										</div>
									</div>
								)}
							</For>
						</div>
					</div>
				</div>

				{/* Example Scenarios */}
				<div class="card bg-base-200 shadow-xl">
					<div class="card-body">
						<h2 class="card-title mb-4">Example Scenarios</h2>

						<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
							<div class="rounded-lg bg-base-300 p-4">
								<div class="mb-2 flex items-center gap-2">
									<TargetIcon class="size-5 text-primary" />
									<h3 class="font-semibold text-primary">Fitness Focused</h3>
								</div>
								<p class="mb-3 text-sm text-base-content/70">
									Goal: Maintain a balanced fitness routine
								</p>
								<ul class="space-y-1 text-sm text-base-content/60">
									<li>• Morning runs (Highest priority, Early Morning)</li>
									<li>• Gym sessions (High priority, min 1hr)</li>
									<li>• Stretching (Normal priority, 15min daily)</li>
									<li>• Meal prep (High priority, Sunday)</li>
								</ul>
							</div>

							<div class="rounded-lg bg-base-300 p-4">
								<div class="mb-2 flex items-center gap-2">
									<BookOpenIcon class="size-5 text-primary" />
									<h3 class="font-semibold text-primary">Learning Journey</h3>
								</div>
								<p class="mb-3 text-sm text-base-content/70">
									Goal: Develop new skills consistently
								</p>
								<ul class="space-y-1 text-sm text-base-content/60">
									<li>• Online courses (Highest priority, 2hrs/day)</li>
									<li>• Reading books (High priority, Evening)</li>
									<li>• Practice coding (High priority, min 1hr)</li>
									<li>• Note-taking (Normal priority, 30min)</li>
								</ul>
							</div>

							<div class="rounded-lg bg-base-300 p-4">
								<div class="mb-2 flex items-center gap-2">
									<SparklesIcon class="size-5 text-primary" />
									<h3 class="font-semibold text-primary">Creative Balance</h3>
								</div>
								<p class="mb-3 text-sm text-base-content/70">
									Goal: Balance work and creative pursuits
								</p>
								<ul class="space-y-1 text-sm text-base-content/60">
									<li>• Side project (Highest priority, Weekend)</li>
									<li>• Drawing/Art (High priority, Evening)</li>
									<li>• Music practice (Normal priority, 45min)</li>
									<li>• Inspiration browsing (Low priority, 20%)</li>
								</ul>
							</div>

							<div class="rounded-lg bg-base-300 p-4">
								<div class="mb-2 flex items-center gap-2">
									<CheckCircleIcon class="size-5 text-primary" />
									<h3 class="font-semibold text-primary">Wellness Routine</h3>
								</div>
								<p class="mb-3 text-sm text-base-content/70">
									Goal: Prioritize mental and physical health
								</p>
								<ul class="space-y-1 text-sm text-base-content/60">
									<li>• Meditation (Highest priority, Early Morning)</li>
									<li>• Yoga (High priority, min 30min)</li>
									<li>• Journaling (Normal priority, Evening)</li>
									<li>• Nature walks (Normal priority, Weekend)</li>
								</ul>
							</div>
						</div>
					</div>
				</div>

				{/* Still Need Help? */}
				<div class="card bg-linear-to-br from-primary/10 to-secondary/10 shadow-xl">
					<div class="card-body items-center text-center">
						<h2 class="card-title">Still Need Help?</h2>
						<p class="text-base-content/70">
							If you have questions not covered here, feel free to reach out or check
							the documentation on GitHub.
						</p>
						<div class="card-actions">
							<a href="/about" class="btn btn-primary">
								Learn More
							</a>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
