import { createSignal } from "solid-js";
import BookOpenIcon from "lucide-solid/icons/book-open";
import TargetIcon from "lucide-solid/icons/target";
import SparklesIcon from "lucide-solid/icons/sparkles";
import CodeIcon from "lucide-solid/icons/code";
import GithubIcon from "lucide-solid/icons/github";
import CalendarIcon from "lucide-solid/icons/calendar";
import SettingsIcon from "lucide-solid/icons/settings";
import ClockIcon from "lucide-solid/icons/clock";
import PaletteIcon from "lucide-solid/icons/palette";

export default function About() {
	const [expandedSection, setExpandedSection] = createSignal<string | null>(null);

	const toggleSection = (section: string) => {
		setExpandedSection(expandedSection() === section ? null : section);
	};

	return (
		<div class="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
			<div class="space-y-6">
				{/* Header */}
				<div class="text-center">
					<h1 class="mb-4 text-4xl font-bold text-primary">
						About Timetable Creator
					</h1>
					<p class="text-lg text-base-content/70">
						Your intelligent companion for organizing leisure time
					</p>
				</div>

				{/* Main Description Card */}
				<div class="card bg-base-200 shadow-xl">
					<div class="card-body">
						<h2 class="card-title">
							<BookOpenIcon class="size-6 text-primary" />
							What is Timetable Creator?
						</h2>
						<p class="text-base-content/80">
							Timetable Creator is a smart scheduling application designed to help you
							make the most of your free time. Instead of manually planning every
							activity, simply tell us what you want to do and when you're available,
							and we'll generate an optimized schedule that respects your priorities
							and preferences.
						</p>
					</div>
				</div>

				{/* Key Concepts */}
				<div class="card bg-base-200 shadow-xl">
					<div class="card-body">
						<h2 class="card-title mb-4">
							<TargetIcon class="size-6 text-secondary" />
							Key Concepts
						</h2>

						<div class="space-y-3">
							{/* Timespans */}
							<div class="collapse collapse-arrow bg-base-300">
								<input
									type="checkbox"
									checked={expandedSection() === "timespans"}
									onChange={() => toggleSection("timespans")}
								/>
								<div class="collapse-title flex items-center gap-2 text-lg font-medium">
									<CalendarIcon class="size-5 text-primary" />
									Timespans
								</div>
								<div class="collapse-content">
									<p class="text-base-content/70">
										Timespans represent your free time slots. For example, you might
										have free time from 11:00 AM to 1:00 PM on weekdays. You can create
										multiple timespans for different days, and they can repeat daily,
										weekly, monthly, or yearly. Overlapping timespans are automatically
										handled.
									</p>
								</div>
							</div>

							{/* Activities */}
							<div class="collapse collapse-arrow bg-base-300">
								<input
									type="checkbox"
									checked={expandedSection() === "activities"}
									onChange={() => toggleSection("activities")}
								/>
								<div class="collapse-title flex items-center gap-2 text-lg font-medium">
									<TargetIcon class="size-5 text-secondary" />
									Activities
								</div>
								<div class="collapse-content">
									<p class="text-base-content/70">
										Activities are things you want to do during your free time - like
										biking, reading, gaming, or stretching. Each activity can have
										priorities, time constraints (minimum/maximum duration), preferred
										days, and preferred times of day. The scheduler uses this information
										to optimally allocate your time.
									</p>
								</div>
							</div>

							{/* Constraints */}
							<div class="collapse collapse-arrow bg-base-300">
								<input
									type="checkbox"
									checked={expandedSection() === "constraints"}
									onChange={() => toggleSection("constraints")}
								/>
								<div class="collapse-title flex items-center gap-2 text-lg font-medium">
									<SettingsIcon class="size-5 text-accent" />
									Constraints & Preferences
								</div>
								<div class="collapse-content">
									<div class="space-y-2 text-base-content/70">
										<p>You can set various constraints on your activities:</p>
										<ul class="ml-6 list-disc space-y-1">
											<li>
												<strong>Priority:</strong> Higher priority activities are
												scheduled first and get more time
											</li>
											<li>
												<strong>Time Constraints:</strong> Set minimum and maximum
												durations (in hours or as a percentage of total time)
											</li>
											<li>
												<strong>Frequency:</strong> How often the activity should occur
												(once, daily, weekly, etc.)
											</li>
											<li>
												<strong>Preferred Days:</strong> Specify which days of the week
												work best
											</li>
											<li>
												<strong>Preferred Time:</strong> Morning person? Night owl? Set
												when you prefer to do each activity
											</li>
											<li>
												<strong>Tags:</strong> Organize activities by category (work,
												health, learning, etc.)
											</li>
										</ul>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* Features */}
				<div class="card bg-base-200 shadow-xl">
					<div class="card-body">
						<h2 class="card-title mb-4">
							<SparklesIcon class="size-6 text-accent" />
							Features
						</h2>

						<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<div class="rounded-lg bg-base-300 p-4">
								<div class="mb-2 flex items-center gap-2">
									<SparklesIcon class="size-5 text-primary" />
									<h3 class="font-semibold text-primary">Smart Scheduling</h3>
								</div>
								<p class="text-sm text-base-content/70">
									Our algorithm considers priorities, preferences, and constraints to
									create an optimal schedule that maximizes your satisfaction.
								</p>
							</div>

							<div class="rounded-lg bg-base-300 p-4">
								<div class="mb-2 flex items-center gap-2">
									<ClockIcon class="size-5 text-primary" />
									<h3 class="font-semibold text-primary">Flexible Time Allocation</h3>
								</div>
								<p class="text-sm text-base-content/70">
									Specify time in absolute terms (e.g., "2 hours") or relative terms
									(e.g., "15% of total time").
								</p>
							</div>

							<div class="rounded-lg bg-base-300 p-4">
								<div class="mb-2 flex items-center gap-2">
									<CalendarIcon class="size-5 text-primary" />
									<h3 class="font-semibold text-primary">Visual Calendar</h3>
								</div>
								<p class="text-sm text-base-content/70">
									See your free time slots and generated schedules in an intuitive
									calendar interface.
								</p>
							</div>

							<div class="rounded-lg bg-base-300 p-4">
								<div class="mb-2 flex items-center gap-2">
									<CalendarIcon class="size-5 text-primary" />
									<h3 class="font-semibold text-primary">Recurring Schedules</h3>
								</div>
								<p class="text-sm text-base-content/70">
									Set up activities and timespans that repeat daily, weekly, monthly,
									or yearly.
								</p>
							</div>

							<div class="rounded-lg bg-base-300 p-4">
								<div class="mb-2 flex items-center gap-2">
									<TargetIcon class="size-5 text-primary" />
									<h3 class="font-semibold text-primary">Activity Tagging</h3>
								</div>
								<p class="text-sm text-base-content/70">
									Organize activities with custom tags to group related tasks and
									balance different life areas.
								</p>
							</div>

							<div class="rounded-lg bg-base-300 p-4">
								<div class="mb-2 flex items-center gap-2">
									<PaletteIcon class="size-5 text-primary" />
									<h3 class="font-semibold text-primary">Dark Mode</h3>
								</div>
								<p class="text-sm text-base-content/70">
									Easy on the eyes with beautiful light and dark themes that match your
									preference.
								</p>
							</div>
						</div>
					</div>
				</div>

				{/* Tech Stack */}
				<div class="card bg-base-200 shadow-xl">
					<div class="card-body">
						<h2 class="card-title mb-4">
							<CodeIcon class="size-6 text-info" />
							Built With
						</h2>

						<div class="flex flex-wrap gap-2">
							<span class="badge badge-primary badge-lg">SolidJS</span>
							<span class="badge badge-secondary badge-lg">SolidStart</span>
							<span class="badge badge-accent badge-lg">TypeScript</span>
							<span class="badge badge-info badge-lg">Tailwind CSS</span>
							<span class="badge badge-success badge-lg">DaisyUI</span>
							<span class="badge badge-warning badge-lg">Valibot</span>
							<span class="badge badge-error badge-lg">date-fns</span>
						</div>

						<div class="mt-4">
							<p class="text-sm text-base-content/70">
								This project leverages modern web technologies to provide a fast,
								reactive, and type-safe user experience. Built with performance and
								developer experience in mind.
							</p>
						</div>
					</div>
				</div>

				{/* How It Works */}
				<div class="card bg-base-200 shadow-xl">
					<div class="card-body">
						<h2 class="card-title mb-4">How It Works</h2>

						<div class="space-y-4">
							<div class="flex gap-4">
								<div class="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-content font-bold">
									1
								</div>
								<div>
									<h3 class="mb-1 font-semibold">Define Your Free Time</h3>
									<p class="text-sm text-base-content/70">
										Use the calendar to mark when you're available. Set recurring
										timespans for your regular schedule.
									</p>
								</div>
							</div>

							<div class="flex gap-4">
								<div class="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-content font-bold">
									2
								</div>
								<div>
									<h3 class="mb-1 font-semibold">Add Your Activities</h3>
									<p class="text-sm text-base-content/70">
										List everything you want to do, set priorities, time constraints,
										and preferences for each activity.
									</p>
								</div>
							</div>

							<div class="flex gap-4">
								<div class="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-content font-bold">
									3
								</div>
								<div>
									<h3 class="mb-1 font-semibold">Generate Your Timetable</h3>
									<p class="text-sm text-base-content/70">
										Choose your date range and let our algorithm create an optimized
										schedule that fits all your activities into your available time.
									</p>
								</div>
							</div>

							<div class="flex gap-4">
								<div class="flex size-10 shrink-0 items-center justify-center rounded-full bg-info text-info-content font-bold">
									4
								</div>
								<div>
									<h3 class="mb-1 font-semibold">Review & Use</h3>
									<p class="text-sm text-base-content/70">
										View your generated schedule, save it to history, and start making
										the most of your time!
									</p>
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* GitHub Link */}
				<div class="card bg-linear-to-br from-primary/10 to-secondary/10 shadow-xl">
					<div class="card-body items-center text-center">
						<GithubIcon class="size-12 text-base-content/70" />
						<h2 class="card-title">Open Source</h2>
						<p class="text-base-content/70">
							This project is open source and available on GitHub. Contributions,
							issues, and feedback are welcome!
						</p>
						<div class="card-actions">
							<a
								href="https://github.com/iceman8911/timetable-creator"
								target="_blank"
								rel="noopener noreferrer"
								class="btn btn-primary"
							>
								<GithubIcon class="size-5" />
								View on GitHub
							</a>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
