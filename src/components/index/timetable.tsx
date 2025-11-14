import * as dateFns from "date-fns";
import PlusIcon from "lucide-solid/icons/plus";
import SaveIcon from "lucide-solid/icons/save";
import CalendarIcon from "lucide-solid/icons/calendar";
import ClockIcon from "lucide-solid/icons/clock";
import AlertTriangleIcon from "lucide-solid/icons/alert-triangle";
import CheckCircleIcon from "lucide-solid/icons/check-circle";
import { createSignal, For, Index, Show } from "solid-js";
import { createStore } from "solid-js/store";
import type { ActivityCollection } from "~/models/activity";
import type { TimeRange, TimespanCollection } from "~/models/timespan";
import { DATE_FNS_FORMATTER } from "~/shared/constants";
import { gActivityCollections, gTimespanCollections } from "~/shared/variables";
import { getRandomUUID } from "~/utils/random";
import {
	generateTimetable as generateTimetableFn,
	type TimetableResult,
} from "~/utils/timetable-generator";
import { BaseButton } from "../button";
import { BaseModal, closeModal, showModal } from "../modal";

type TimetableGeneratorProps =
	| { type: "global" }
	| {
			type: "input";
			timespans: TimespanCollection;
			activities: ActivityCollection;
	  };

type TimetableGeneratorComponentProps = {
	class?: string;
} & TimetableGeneratorProps;

const DEFAULT_TIMETABLE_RESULT_DATA = {
	allocations: new Map(),
	unallocated: [],
	unusedMinutes: 0,
} as const satisfies TimetableResult;

function createTimetable(
	arg: TimetableGeneratorProps & { timeRange: TimeRange },
): TimetableResult {
	return arg.type === "global"
		? generateTimetableFn(
				gActivityCollections,
				gTimespanCollections,
				arg.timeRange,
			)
		: generateTimetableFn(arg.activities, arg.timespans, arg.timeRange);
}

function TimetableResultDisplayModal(props: {
	modalId: string;
	timetable: TimetableResult;
	timeRange: TimeRange;
}) {
	const [timetableName, setTimetableName] = createSignal(
		`Timetable ${dateFns.format(new Date(), "MMM d, yyyy")}`,
	);
	const [isSaving, setIsSaving] = createSignal(false);

	const saveTimetable = () => {
		setIsSaving(true);

		const savedTimetable = {
			id: getRandomUUID(),
			name: timetableName(),
			createdAt: new Date().toISOString(),
			dateRange: {
				start: props.timeRange.start.toISOString(),
				end: props.timeRange.end.toISOString(),
			},
			result: {
				allocations: Array.from(props.timetable.allocations.entries()),
				unallocated: props.timetable.unallocated,
				unusedMinutes: props.timetable.unusedMinutes,
			},
		};

		const existing = localStorage.getItem("savedTimetables");
		const timetables = existing ? JSON.parse(existing) : [];
		timetables.push(savedTimetable);

		localStorage.setItem("savedTimetables", JSON.stringify(timetables));

		setTimeout(() => {
			setIsSaving(false);
			closeModal(props.modalId);
			window.location.href = "/history";
		}, 500);
	};

	const totalAllocatedMinutes = Array.from(props.timetable.allocations.values()).reduce(
		(sum, alloc) => sum + alloc.allocatedMinutes,
		0,
	);

	const formatMinutes = (minutes: number) => {
		const hours = Math.floor(minutes / 60);
		const mins = minutes % 60;
		if (hours === 0) return `${mins}m`;
		if (mins === 0) return `${hours}h`;
		return `${hours}h ${mins}m`;
	};

	return (
		<BaseModal modalId={props.modalId} title="Timetable Results" class="max-w-4xl">
			<div class="space-y-6">
				{/* Summary Cards */}
				<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
					<div class="card bg-primary/10">
						<div class="card-body p-4">
							<div class="flex items-center gap-3">
								<CheckCircleIcon class="size-8 text-primary" />
								<div>
									<div class="text-2xl font-bold text-primary">
										{props.timetable.allocations.size}
									</div>
									<div class="text-xs text-base-content/70">Allocated Activities</div>
								</div>
							</div>
						</div>
					</div>

					<div class="card bg-warning/10">
						<div class="card-body p-4">
							<div class="flex items-center gap-3">
								<AlertTriangleIcon class="size-8 text-warning" />
								<div>
									<div class="text-2xl font-bold text-warning">
										{props.timetable.unallocated.length}
									</div>
									<div class="text-xs text-base-content/70">Unallocated</div>
								</div>
							</div>
						</div>
					</div>

					<div class="card bg-info/10">
						<div class="card-body p-4">
							<div class="flex items-center gap-3">
								<ClockIcon class="size-8 text-info" />
								<div>
									<div class="text-2xl font-bold text-info">
										{formatMinutes(props.timetable.unusedMinutes)}
									</div>
									<div class="text-xs text-base-content/70">Unused Time</div>
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* Date Range */}
				<div class="rounded-lg bg-base-300 p-4">
					<div class="flex items-center gap-2 text-sm">
						<CalendarIcon class="size-4 text-primary" />
						<span class="font-medium">Schedule Period:</span>
						<span class="text-base-content/70">
							{dateFns.format(props.timeRange.start, "MMMM d, yyyy")} -{" "}
							{dateFns.format(props.timeRange.end, "MMMM d, yyyy")}
						</span>
					</div>
				</div>

				{/* Allocated Activities */}
				<div class="rounded-lg bg-base-200 p-4">
					<h3 class="mb-4 flex items-center gap-2 text-lg font-semibold">
						<CheckCircleIcon class="size-5 text-success" />
						Allocated Activities
					</h3>

					<Show
						when={props.timetable.allocations.size > 0}
						fallback={
							<p class="text-center text-base-content/60">No activities allocated</p>
						}
					>
						<div class="space-y-3">
							<For each={Array.from(props.timetable.allocations.values())}>
								{(allocation) => (
									<div class="rounded-lg bg-base-300 p-4">
										<div class="mb-2 flex flex-wrap items-center justify-between gap-2">
											<div class="flex items-center gap-2">
												<span class="font-semibold text-primary text-lg">
													{allocation.activity.name}
												</span>
												<span class="badge badge-sm badge-outline">
													{allocation.activity.priority}
												</span>
											</div>
											<div class="flex items-center gap-2">
												<ClockIcon class="size-4 text-info" />
												<span class="font-medium text-info">
													{formatMinutes(allocation.allocatedMinutes)}
												</span>
											</div>
										</div>

										<div class="flex flex-wrap gap-2">
											<For each={allocation.timespanStrings}>
												{(timeString) => (
													<span class="badge badge-ghost badge-sm">
														{timeString}
													</span>
												)}
											</For>
										</div>

										<Show when={allocation.activity.tags.length > 0}>
											<div class="mt-2 flex flex-wrap gap-1">
												<For each={allocation.activity.tags}>
													{(tag) => (
														<span class="badge badge-secondary badge-xs">
															{tag}
														</span>
													)}
												</For>
											</div>
										</Show>
									</div>
								)}
							</For>
						</div>
					</Show>
				</div>

				{/* Unallocated Activities */}
				<Show when={props.timetable.unallocated.length > 0}>
					<div class="rounded-lg border-2 border-warning/30 bg-warning/10 p-4">
						<h3 class="mb-3 flex items-center gap-2 text-lg font-semibold text-warning">
							<AlertTriangleIcon class="size-5" />
							Unallocated Activities
						</h3>
						<div class="mb-3 flex flex-wrap gap-2">
							<For each={props.timetable.unallocated}>
								{(activity) => (
									<span class="badge badge-warning badge-lg">
										{activity.name}
									</span>
								)}
							</For>
						</div>
						<div class="alert alert-warning">
							<AlertTriangleIcon class="size-5 shrink-0" />
							<div class="text-sm">
								These activities couldn't be scheduled. Try reducing their minimum
								time requirements, lowering their priority, or adding more free time
								slots.
							</div>
						</div>
					</div>
				</Show>

				{/* Time Efficiency */}
				<div class="rounded-lg bg-base-200 p-4">
					<h3 class="mb-3 text-lg font-semibold">Time Efficiency</h3>
					<div class="space-y-3">
						<div>
							<div class="mb-1 flex justify-between text-sm">
								<span class="text-base-content/70">Allocated Time</span>
								<span class="font-medium">
									{formatMinutes(totalAllocatedMinutes)}
								</span>
							</div>
							<progress
								class="progress progress-primary w-full"
								value={totalAllocatedMinutes}
								max={totalAllocatedMinutes + props.timetable.unusedMinutes}
							/>
						</div>

						<div class="grid grid-cols-2 gap-3 text-sm">
							<div class="rounded bg-base-300 p-3">
								<div class="text-base-content/60">Total Time</div>
								<div class="font-semibold">
									{formatMinutes(totalAllocatedMinutes + props.timetable.unusedMinutes)}
								</div>
							</div>
							<div class="rounded bg-base-300 p-3">
								<div class="text-base-content/60">Efficiency</div>
								<div class="font-semibold">
									{Math.round(
										(totalAllocatedMinutes /
											(totalAllocatedMinutes + props.timetable.unusedMinutes)) *
											100,
									)}
									%
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* Save Section */}
				<div class="rounded-lg bg-base-200 p-4">
					<h3 class="mb-3 text-lg font-semibold">Save This Timetable</h3>
					<div class="flex flex-col gap-3 sm:flex-row">
						<input
							type="text"
							class="input flex-1"
							placeholder="Enter timetable name..."
							value={timetableName()}
							onInput={(e) => setTimetableName(e.target.value)}
						/>
						<button
							type="button"
							class={`btn btn-primary ${isSaving() ? "btn-disabled" : ""}`}
							onClick={saveTimetable}
							disabled={isSaving()}
						>
							{isSaving() ? (
								<>
									<span class="loading loading-spinner loading-sm" />
									Saving...
								</>
							) : (
								<>
									<SaveIcon class="size-4" />
									Save to History
								</>
							)}
						</button>
					</div>
				</div>

				{/* Action Buttons */}
				<div class="flex flex-wrap justify-end gap-3">
					<BaseButton
						class="btn-ghost"
						onClick={() => closeModal(props.modalId)}
					>
						Close
					</BaseButton>
					<a href="/history" class="btn btn-secondary">
						<CalendarIcon class="size-4" />
						View History
					</a>
				</div>
			</div>
		</BaseModal>
	);
}

function TimetableGeneratorModal(props: {
	modalId: string;
	timetableGenProps: TimetableGeneratorProps;
}) {
	const timetableResultDisplayModalId = getRandomUUID();

	const [timeRange, setTimeRange] = createStore<TimeRange>({
		end: dateFns.addDays(new Date(), 7),
		start: new Date(),
	});

	const [timetableResult, setTimetableResult] = createStore<TimetableResult>(
		structuredClone(DEFAULT_TIMETABLE_RESULT_DATA),
	);

	const [isGenerating, setIsGenerating] = createSignal(false);
	const [error, setError] = createSignal<string | null>(null);

	const handleCreateTimetable = (
		e: SubmitEvent & {
			currentTarget: HTMLFormElement;
		},
	) => {
		e.preventDefault();

		if (!e.currentTarget.reportValidity()) {
			return;
		}

		setError(null);
		setIsGenerating(true);

		setTimeout(() => {
			try {
				if (dateFns.isAfter(timeRange.start, timeRange.end)) {
					setError("End date must be after start date");
					setIsGenerating(false);
					return;
				}

				const activitiesCount = Array.from(
					props.timetableGenProps.type === "global"
						? gActivityCollections.values
						: props.timetableGenProps.activities.values,
				).length;

				if (activitiesCount === 0) {
					setError("Please add at least one activity before generating a timetable");
					setIsGenerating(false);
					return;
				}

				const createdTimetable = createTimetable({
					...props.timetableGenProps,
					timeRange,
				});

				setTimetableResult(createdTimetable);
				setIsGenerating(false);
				closeModal(props.modalId);
				showModal(timetableResultDisplayModalId);
			} catch (err) {
				setError("Failed to generate timetable. Please try again.");
				console.error("Timetable generation error:", err);
				setIsGenerating(false);
			}
		}, 100);
	};

	return (
		<>
			<BaseModal modalId={props.modalId} title="Generate a Timetable">
				<form
					class="grid gap-4 rounded-box border border-base-300 bg-base-200 p-4"
					onSubmit={handleCreateTimetable}
				>
					<Show when={error()}>
						<div class="alert alert-error">
							<AlertTriangleIcon class="size-5 shrink-0" />
							<span class="text-sm">{error()}</span>
						</div>
					</Show>

					<fieldset class="fieldset">
						<legend class="fieldset-legend">
							From: <span class="text-error">*</span>
						</legend>
						<input
							class="input w-full"
							onInput={(e) =>
								setTimeRange("start", e.target.valueAsDate ?? new Date())
							}
							required
							type="date"
							value={dateFns.format(
								timeRange.start,
								DATE_FNS_FORMATTER.YEAR_MONTH_DAY,
							)}
						/>
					</fieldset>

					<fieldset class="fieldset">
						<legend class="fieldset-legend">
							Till: <span class="text-error">*</span>
						</legend>
						<input
							class="input w-full"
							onInput={(e) =>
								setTimeRange("end", e.target.valueAsDate ?? new Date())
							}
							required
							type="date"
							value={dateFns.format(
								timeRange.end,
								DATE_FNS_FORMATTER.YEAR_MONTH_DAY,
							)}
						/>
					</fieldset>

					<div class="alert alert-info">
						<AlertTriangleIcon class="size-5 shrink-0" />
						<span class="text-sm">
							The timetable will be generated for the selected date range using your
							current activities and timespans.
						</span>
					</div>

					<BaseButton
						class={`btn-primary ${isGenerating() ? "btn-disabled" : ""}`}
						type="submit"
						disabled={isGenerating()}
					>
						{isGenerating() ? (
							<>
								<span class="loading loading-spinner loading-sm" />
								Generating...
							</>
						) : (
							<>
								<PlusIcon />
								Generate Timetable
							</>
						)}
					</BaseButton>
				</form>
			</BaseModal>

			<TimetableResultDisplayModal
				modalId={timetableResultDisplayModalId}
				timetable={timetableResult}
				timeRange={timeRange}
			/>
		</>
	);
}

export default function GenerateTimetableButton(
	props: TimetableGeneratorComponentProps,
) {
	const timetableGeneratorModalId = getRandomUUID();

	const handleShowModal = () => showModal(timetableGeneratorModalId);

	return (
		<>
			<BaseButton
				class={`btn-primary ${props.class}`}
				onClick={handleShowModal}
			>
				<PlusIcon />
				Generate Timetable
			</BaseButton>

			<TimetableGeneratorModal
				modalId={timetableGeneratorModalId}
				timetableGenProps={props}
			/>
		</>
	);
}
