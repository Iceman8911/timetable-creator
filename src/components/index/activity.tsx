import PlusIcon from "lucide-solid/icons/plus";
import EditIcon from "lucide-solid/icons/square-pen";
import { createMemo, createSelector, createSignal, For, Show } from "solid-js";
import { createStore, produce } from "solid-js/store";
import * as v from "valibot";
import {
	type Activity,
	ActivityPrioritySchema,
	type ActivityProps,
	type ActivityTimeSchema,
	TimeOfDaySchema,
} from "~/models/activity";
import {
	NumberBetweenZeroAndOneInclusivelySchema,
	OccurenceFrequencySchema,
} from "~/models/shared";
import type { DayOfWeekSchema } from "~/models/timespan";
import { gActivityCollections } from "~/shared/variables";
import { getRandomUUID } from "~/utils/random";
import { capitalizeString } from "~/utils/string";
import { BaseButton, ErrorButton, OtherOptionsButton } from "../button";
import { BaseModal, closeModal, showModal } from "../modal";

export default function ActivitySummary(props: { class?: string }) {
	return (
		<div
			class={`grid h-[40dvh] grid-rows-[2.25rem_1fr_2.75rem] overflow-auto rounded-box bg-base-200 p-4 sm:h-auto ${props.class ?? ""}`}
		>
			<ActivitySummaryHeader />

			<ActivitySummaryList />

			<ActivitySummaryFooter />
		</div>
	);
}

function ActivitySummaryHeader() {
	return (
		<h2 class="flex justify-between">
			Activities
			<OtherOptionsButton class="btn-ghost btn-sm" onClick={() => {}} />
		</h2>
	);
}

function ActivitySummaryList() {
	const activities = createMemo(() => Array.from(gActivityCollections.values));

	return (
		<div class="overflow-y-auto">
			<Show
				fallback={
					<div class="flex h-full items-center justify-center text-base-content/60">
						<p class="text-center">
							No activities yet.
							<br />
							<span class="text-sm">Add your first activity below!</span>
						</p>
					</div>
				}
				when={activities().length > 0}
			>
				<ul class="space-y-2">
					<For each={activities()}>
						{(activity) => <ActivityListItem activity={activity} />}
					</For>
				</ul>
			</Show>
		</div>
	);
}

function ActivityListItem(props: { activity: Activity }) {
	const activity = () => props.activity;

	const editModalId = getRandomUUID();

	const priorityColors = {
		high: "border-l-warning bg-warning/10",
		highest: "border-l-error bg-error/10",
		low: "border-l-info bg-info/10",
		lowest: "border-l-base-300 bg-base-100",
		normal: "border-l-primary bg-primary/10",
	} as const satisfies Record<ActivityPrioritySchema, string>;

	const priorityColorClass = createMemo(() => {
		return priorityColors[activity().priority];
	});

	const timeDisplay = createMemo(() => {
		const min = activity().minTimeString;
		const max = activity().maxTimeString;

		const maxTime = activity().maxTime;

		// Show range if min and max are different
		if (min !== max && maxTime.type === "time" && maxTime.time !== Infinity) {
			return `${min} - ${max}`;
		}

		return min;
	});

	const handleDeleteActivity = () => {
		gActivityCollections.removeActivities(activity().id);
	};

	return (
		<li
			class={`card card-xs sm:card-sm lg:card-md card-border ${priorityColorClass()}`}
		>
			<div class="card-body">
				{/* Title, Priority, Edit Btn, and Delete Btn */}
				<div class="card-title">
					<h3 class="font-medium">{activity().name}</h3>
					<span class="badge badge-outline badge-xs">
						{capitalizeString(activity().priority)}
					</span>

					<BaseButton
						class="btn-xs lg:btn-sm btn-circle btn-info btn-soft ml-auto"
						onClick={() => showModal(editModalId)}
					>
						<EditIcon class="scale-85" />

						<CreateActivityDialog
							activityToEdit={activity()}
							modalId={editModalId}
						/>
					</BaseButton>

					<ErrorButton
						class="btn-xs lg:btn-sm btn-soft ml-2"
						onClick={handleDeleteActivity}
					/>
				</div>

				{/* Time, Frequency, When */}
				<div class="flex flex-wrap items-center gap-3 text-base-content/70 text-xs *:flex *:items-center *:gap-1">
					<span>
						<span class="font-medium">Time:</span>
						{timeDisplay()}
					</span>

					<span>
						<span class="font-medium">Freq:</span>
						{capitalizeString(activity().frequency)}
					</span>

					<Show when={activity().preferredTimeOfDay !== "any-time"}>
						<span>
							<span class="font-medium">When:</span>
							{activity()
								.preferredTimeOfDay.split("-")
								.map(capitalizeString)
								.join(" ")}
						</span>
					</Show>
				</div>

				<Show when={activity().preferredDays.length > 0}>
					<div class="flex flex-wrap gap-1">
						<For each={activity().preferredDays}>
							{(day) => (
								<span class="badge badge-ghost badge-xs">
									{capitalizeString(day)}
								</span>
							)}
						</For>
					</div>
				</Show>

				<Show when={activity().tags.length > 0}>
					<div class="flex flex-wrap gap-1">
						<For each={activity().tags}>
							{(tag) => (
								<span class="badge badge-secondary badge-xs">{tag}</span>
							)}
						</For>
					</div>
				</Show>

				{/*<div class="flex items-center gap-2 text-base-content/60 text-xs">
					<Show when={activity().isSplittable}>
						<span class="badge badge-info badge-xs">Splittable</span>
					</Show>
				</div>*/}
			</div>
		</li>
	);
}

function ActivitySummaryFooter() {
	const modalId = getRandomUUID();

	return (
		<>
			<BaseButton class="btn-primary btn-sm" onClick={() => showModal(modalId)}>
				<PlusIcon /> Add Activity
			</BaseButton>
			<CreateActivityDialog modalId={modalId} />
		</>
	);
}

function CreateActivityDialog(props: {
	modalId: string;
	activityToEdit?: ActivityProps;
}) {
	const isEditMode = () => !!props.activityToEdit;

	const availablePriorities = [
		"lowest",
		"low",
		"normal",
		"high",
		"highest",
	] as const satisfies ActivityPrioritySchema[];

	const availableFrequencies = [
		"once",
		"daily",
		"weekly",
		"monthly",
		"yearly",
	] as const satisfies OccurenceFrequencySchema[];

	const availableTimeOfDay = [
		"any-time",
		"early-morning",
		"morning",
		"afternoon",
		"evening",
		"night",
		"late-night",
	] as const satisfies TimeOfDaySchema[];

	const availableDays = [
		"Monday",
		"Tuesday",
		"Wednesday",
		"Thursday",
		"Friday",
		"Saturday",
		"Sunday",
	] as const satisfies DayOfWeekSchema[];

	const DEFAULT_FORM_DATA = {
		frequency: "weekly",
		id: "",
		// isSplittable: false,
		maxTime: { time: 2 * 60 * 60 * 1000, type: "time" }, // 2 hours
		minTime: { time: 30 * 60 * 1000, type: "time" }, // 30 minutes
		name: "",
		preferredDays: [],
		preferredTimeOfDay: "any-time",
		priority: "normal",
		tags: [],
	} as const satisfies ActivityProps;

	const [formData, setFormData] = createStore<ActivityProps>(
		props.activityToEdit
			? { ...props.activityToEdit }
			: structuredClone(DEFAULT_FORM_DATA),
	);

	const [minTimeType, setMinTimeType] = createSignal<
		ActivityTimeSchema["type"]
	>(formData.minTime.type);
	const [maxTimeType, setMaxTimeType] = createSignal<
		ActivityTimeSchema["type"]
	>(formData.maxTime.type);

	const minTimeTypeSelector = createSelector(minTimeType);
	const maxTimeTypeSelector = createSelector(maxTimeType);

	let $nameInput!: HTMLInputElement;

	const formatTimeForInput = (time: ActivityTimeSchema) => {
		if (time.type === "time") {
			const hours = Math.floor(time.time / (1000 * 60 * 60));
			const minutes = Math.floor((time.time % (1000 * 60 * 60)) / (1000 * 60));
			return `${`${hours}`.padStart(2, "0")}:${`${minutes}`.padStart(2, "0")}`;
		} else {
			// Since the input uses values between 1 and 100 inclusively
			return time.ratio * 100;
		}
	};

	const parseTimeInput = (
		timeString: string,
		timeType: ActivityTimeSchema["type"],
	): ActivityTimeSchema => {
		if (timeType === "time") {
			const [hoursStr, minutesStr] = timeString.split(":");
			const hours = Number(hoursStr);
			const minutes = Number(minutesStr);

			return {
				time: (hours * 60 + minutes) * 60 * 1000,
				type: "time",
			};
		} else {
			return {
				// Since the `timeString` will be between 1 and 100 inclusively
				ratio: v.parse(
					NumberBetweenZeroAndOneInclusivelySchema,
					Number(timeString) / 100,
				),
				type: "ratio",
			};
		}
	};

	const handleSetFormData = <K extends keyof ActivityProps>(
		key: K,
		value: ActivityProps[K],
	) => {
		setFormData(
			produce((s) => {
				//@ts-expect-error TS can't tell this properly i think
				s[key] = value;
			}),
		);
	};

	const handleTimeInput = (
		e: Event & { target: HTMLInputElement },
		timeField: "minTime" | "maxTime",
		timeType: ActivityTimeSchema["type"],
	) => {
		const timeValue = parseTimeInput(e.target.value, timeType);
		handleSetFormData(timeField, timeValue);
	};

	const handleTimeType = (
		{ target: { value } }: Event & { target: HTMLSelectElement },
		timeField: "minTime" | "maxTime",
	) => {
		const timeValue: ActivityTimeSchema["type"] =
			value === "ratio" ? value : "time";

		timeField === "maxTime"
			? setMaxTimeType(timeValue)
			: setMinTimeType(timeValue);
	};

	const handleDayToggle = (day: DayOfWeekSchema) => {
		setFormData(
			produce((s) => {
				const index = s.preferredDays.indexOf(day);
				if (index >= 0) {
					s.preferredDays.splice(index, 1);
				} else {
					s.preferredDays.push(day);
				}
			}),
		);
	};

	const handleCreateActivity = (
		e: SubmitEvent & { currentTarget: HTMLFormElement },
	) => {
		e.preventDefault();

		if (!e.currentTarget.reportValidity()) {
			return;
		}

		gActivityCollections.addActivities({
			frequency: formData.frequency,
			id: formData.id,
			// isSplittable: formData.isSplittable,
			maxTime: formData.maxTime,
			minTime: formData.minTime,
			name: formData.name,
			preferredDays: formData.preferredDays,
			preferredTimeOfDay: formData.preferredTimeOfDay,
			priority: formData.priority,
			tags: formData.tags,
		});

		// Reset form
		setFormData(structuredClone(DEFAULT_FORM_DATA));

		closeModal(props.modalId);
	};

	return (
		<BaseModal modalId={props.modalId}>
			<form
				class="grid max-w-2xl gap-4 rounded-box border border-base-300 bg-base-200 p-4"
				onSubmit={handleCreateActivity}
			>
				<h3 class="font-semibold text-lg">
					{isEditMode() ? "Edit Activity" : "Create New Activity"}
				</h3>

				{/* Name */}
				<fieldset class="fieldset">
					<legend class="fieldset-legend">
						Activity Name <span class="text-error">*</span>
					</legend>
					<input
						class="input w-full"
						onInput={(e) => handleSetFormData("name", e.target.value)}
						placeholder="e.g., Morning Exercise, Read Book"
						ref={$nameInput}
						required
						type="text"
						value={formData.name}
					/>
				</fieldset>

				{/* Priority */}
				<fieldset class="fieldset">
					<legend class="fieldset-legend">Priority</legend>
					<select
						class="select w-full"
						onChange={(e) =>
							handleSetFormData(
								"priority",
								v.parse(ActivityPrioritySchema, e.target.value),
							)
						}
						value={formData.priority}
					>
						<For each={availablePriorities}>
							{(priority) => (
								<option value={priority}>{capitalizeString(priority)}</option>
							)}
						</For>
					</select>
				</fieldset>

				{/* Time Configuration */}
				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<fieldset class="fieldset">
						<legend class="fieldset-legend">Min Time</legend>

						<select
							class="select w-full"
							onInput={(e) => handleTimeType(e, "minTime")}
						>
							<option selected={minTimeTypeSelector("time")} value="time">
								Raw Time
							</option>
							<option selected={minTimeTypeSelector("ratio")} value="ratio">
								Total Time Ratio
							</option>
						</select>

						<input
							class="input w-full"
							max={minTimeTypeSelector("ratio") ? 100 : undefined}
							min={minTimeTypeSelector("ratio") ? 1 : undefined}
							onInput={(e) => handleTimeInput(e, "minTime", minTimeType())}
							placeholder={
								minTimeTypeSelector("ratio")
									? "Enter a number from 1 till 100"
									: ""
							}
							type={minTimeTypeSelector("ratio") ? "number" : "time"}
							value={formatTimeForInput(formData.minTime)}
						/>
					</fieldset>

					<fieldset class="fieldset">
						<legend class="fieldset-legend">Max Time</legend>

						<select
							class="select w-full"
							onInput={(e) => handleTimeType(e, "maxTime")}
						>
							<option selected={maxTimeTypeSelector("time")} value="time">
								Raw Time
							</option>
							<option selected={maxTimeTypeSelector("ratio")} value="ratio">
								Total Time Ratio
							</option>
						</select>

						<input
							class="input w-full"
							max={maxTimeTypeSelector("ratio") ? 100 : undefined}
							min={maxTimeTypeSelector("ratio") ? 1 : undefined}
							onInput={(e) => handleTimeInput(e, "maxTime", maxTimeType())}
							placeholder={
								maxTimeTypeSelector("ratio")
									? "Enter a number from 1 till 100"
									: ""
							}
							type={maxTimeTypeSelector("ratio") ? "number" : "time"}
							value={formatTimeForInput(formData.maxTime)}
						/>
					</fieldset>
				</div>

				{/* Frequency & Time of Day */}
				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<fieldset class="fieldset">
						<legend class="fieldset-legend">Frequency</legend>
						<select
							class="select w-full"
							onChange={(e) =>
								handleSetFormData(
									"frequency",
									v.parse(OccurenceFrequencySchema, e.target.value),
								)
							}
							value={formData.frequency}
						>
							<For each={availableFrequencies}>
								{(freq) => (
									<option value={freq}>{capitalizeString(freq)}</option>
								)}
							</For>
						</select>
					</fieldset>

					<fieldset class="fieldset">
						<legend class="fieldset-legend">Preferred Time</legend>
						<select
							class="select w-full"
							onChange={(e) =>
								handleSetFormData(
									"preferredTimeOfDay",
									v.parse(TimeOfDaySchema, e.target.value),
								)
							}
							value={formData.preferredTimeOfDay}
						>
							<For each={availableTimeOfDay}>
								{(timeOfDay) => (
									<option value={timeOfDay}>
										{timeOfDay === "any-time"
											? "Any Time"
											: timeOfDay.split("-").map(capitalizeString).join(" ")}
									</option>
								)}
							</For>
						</select>
					</fieldset>
				</div>

				{/* Preferred Days */}
				<fieldset class="fieldset">
					<legend class="fieldset-legend">Preferred Days (optional)</legend>
					<div class="flex flex-wrap gap-2">
						<For each={availableDays}>
							{(day) => (
								<label class="label cursor-pointer gap-2">
									<input
										checked={formData.preferredDays.includes(day)}
										class="checkbox checkbox-sm"
										onChange={() => handleDayToggle(day)}
										type="checkbox"
									/>
									<span class="label-text text-sm">{day.slice(0, 3)}</span>
								</label>
							)}
						</For>
					</div>
				</fieldset>

				{/* Options */}
				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<fieldset class="fieldset overflow-auto contain-content sm:contain-strict">
						<legend class="fieldset-legend">Options</legend>
						{/*<label class="label cursor-pointer justify-start gap-3">
							<input
								checked={formData.isSplittable}
								class="checkbox"
								onChange={(e) =>
									handleSetFormData("isSplittable", e.target.checked)
								}
								type="checkbox"
							/>
							<span class="label-text">Can be split into smaller sessions</span>
						</label>*/}
					</fieldset>
				</div>

				{/* Tags */}
				<fieldset class="fieldset">
					<legend class="fieldset-legend">Tags (optional)</legend>
					<input
						class="input w-full"
						onInput={(e) =>
							handleSetFormData(
								"tags",
								e.target.value.split(",").map((str) => str.trim()),
							)
						}
						placeholder="work, health, learning (comma-separated)"
						type="text"
						value={formData.tags.join(", ")}
					/>
				</fieldset>

				{/* Submit and cancel Button */}
				<div class="flex justify-end gap-3 pt-4">
					<BaseButton
						class="btn-ghost"
						onClick={() => closeModal(props.modalId)}
						type="button"
					>
						Cancel
					</BaseButton>

					<BaseButton class="btn-primary" type="submit">
						<PlusIcon />
						{isEditMode() ? "Save" : "Create"}
					</BaseButton>
				</div>
			</form>
		</BaseModal>
	);
}
