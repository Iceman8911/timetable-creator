import * as dateFns from "date-fns";
import type {
	Activity,
	ActivityCollection,
	ActivityPrioritySchema,
	TimeOfDaySchema,
} from "~/models/activity";
import type {
	TimeRange,
	Timespan,
	TimespanCollection,
} from "~/models/timespan";
import { convertDateToDayOfWeek } from "./date-and-time";

/** Time of day periods in minutes since midnight */
const TIME_OF_DAY_RANGES = {
	afternoon: [12 * 60, 17 * 60], // 12-5 PM
	"any-time": [0, 24 * 60], // Any time
	"early-morning": [5 * 60, 8 * 60], // 5-8 AM
	evening: [17 * 60, 21 * 60], // 5-9 PM
	"late-night": [0, 5 * 60], // 12-5 AM
	morning: [8 * 60, 12 * 60], // 8-12 PM
	night: [21 * 60, 24 * 60], // 9 PM-12 AM
} as const satisfies Record<TimeOfDaySchema, [number, number]>;

/** Priority value mapping */
const PRIORITY_VALUES = {
	high: 80,
	highest: 100,
	low: 40,
	lowest: 20,
	normal: 60,
} as const satisfies Record<ActivityPrioritySchema, number>;

type Activities = ReadonlyArray<Readonly<Activity>>;

type KeptAndExcludedActivities = { kept: Activities; excluded: Activities };

type ActivitiesAndResolvedDurations = ReadonlyMap<Readonly<Activity>, number>;

type TimespanSlot = {
	timespan: Timespan;
	startMinutes: number;
	durationMinutes: number;
	date: Date;
};

type ActivityAllocation = {
	activity: Activity;
	timespanString: string;
	date: Date;
	startMinutes: number;
	durationMinutes: number;
};

export type TimetableResult = {
	allocations: Map<
		string,
		{
			activity: Activity;
			timespanStrings: string[];
			allocatedMinutes: number;
		}
	>;
	unallocated: Activity[];
	unusedMinutes: number;
};

/** E.g. If a timespan is daily, and the given `timeRange` is 3 days in length, the timespan will appear 3 times in the output */
function* getResolvedTimespansWithinTimeRange(
	timespanCollection: TimespanCollection,
	timeRange: TimeRange,
): Generator<{ timespan: Timespan; date: Date }> {
	for (const iteratedDay of dateFns.eachDayOfInterval({
		end: timeRange.end,
		start: timeRange.start,
	})) {
		for (const timespan of timespanCollection.getTimespans({
			date: iteratedDay,
			type: "occursOn",
		})) {
			yield { date: iteratedDay, timespan };
		}
	}
}

/** In milliseconds */
function getTotalTimeFromResolvedTimespans(
	timespans: Iterable<{ timespan: Timespan; date: Date }>,
): number {
	let totalTime = 0;

	for (const { timespan } of timespans) {
		totalTime += timespan.duration;
	}

	return totalTime;
}

function sortActivitesByPriorityInDescendingOrder(
	activities: Activities,
): Activities {
	return activities.toSorted((activityA, activityB) => {
		const activityAPriority = PRIORITY_VALUES[activityA.priority];
		const activityBPriority = PRIORITY_VALUES[activityB.priority];

		return activityBPriority - activityAPriority;
	});
}

function getTotalMinimumTimeOfActivities(
	activities: Activities,
	totalTime: number,
): number {
	return activities.reduce(
		(totalMinTime, activity) => totalMinTime + activity.realMinTime(totalTime),
		0,
	);
}

function removeActivitiesUntilMinTimesFitAllocation(
	activities: Activities,
	totalTime: number,
): KeptAndExcludedActivities {
	let totalMinTime = getTotalMinimumTimeOfActivities(activities, totalTime);
	let excludeCount = 0;

	while (totalMinTime > totalTime && excludeCount < activities.length) {
		const activityToRemove = activities[activities.length - 1 - excludeCount];
		totalMinTime -= activityToRemove?.realMinTime(totalTime) ?? 0;
		excludeCount++;
	}

	return {
		excluded: activities.slice(activities.length - excludeCount),
		kept: activities.slice(0, activities.length - excludeCount),
	};
}

function calculateActivityDurations(
	activities: Activities,
	totalTime: number,
): ActivitiesAndResolvedDurations {
	const allocations = new Map<Activity, number>();

	// Pass 1: Allocate minimum time to all activities
	let remainingTime = totalTime;
	for (const activity of activities) {
		const minTime = activity.realMinTime(totalTime);
		allocations.set(activity, minTime);
		remainingTime -= minTime;
	}

	// Pass 2: Distribute remaining time by priority (activities already sorted)
	for (const activity of activities) {
		if (remainingTime <= 0) break;

		const currentAllocation = allocations.get(activity) ?? 0;
		const maxTime = activity.realMaxTime(totalTime);
		const canAllocate = maxTime - currentAllocation;

		if (canAllocate > 0) {
			const toAllocate = Math.min(canAllocate, remainingTime);
			allocations.set(activity, currentAllocation + toAllocate);
			remainingTime -= toAllocate;
		}
	}

	return allocations;
}

/** Scores how well a timespan matches an activity's preferences (0-100) */
function scoreTimespanForActivity(
	slot: TimespanSlot,
	activity: Activity,
): number {
	let score = 0;

	// Time of day preference (0-50 points)
	const timeOfDayRanges = TIME_OF_DAY_RANGES[activity.preferredTimeOfDay];
	const [preferredStart, preferredEnd] = timeOfDayRanges;
	const slotStart = slot.startMinutes;
	const slotEnd = slot.startMinutes + slot.durationMinutes;

	// Calculate overlap with preferred time
	const overlapStart = Math.max(slotStart, preferredStart);
	const overlapEnd = Math.min(slotEnd, preferredEnd);
	const overlap = Math.max(0, overlapEnd - overlapStart);
	const slotDuration = slotEnd - slotStart;

	if (slotDuration > 0) {
		score += (overlap / slotDuration) * 50;
	}

	// Day preference (0-50 points)
	if (activity.preferredDays.length === 0) {
		score += 50;
	} else {
		const dayOfWeek = convertDateToDayOfWeek(slot.date);
		if (activity.preferredDays.includes(dayOfWeek)) {
			score += 50;
		}
	}

	return score;
}

/** Converts minutes since midnight to 12-hour time string */
function minutesToTimeString(minutes: number): string {
	const hours = Math.floor(minutes / 60);
	const mins = minutes % 60;
	const isPM = hours >= 12;
	const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
	const pad = (n: number) => String(n).padStart(2, "0");

	return `${pad(displayHours)}:${pad(mins)} ${isPM ? "PM" : "AM"}`;
}

/** Creates time slots from resolved timespans, each with its date and available duration */
function createTimespanSlots(
	resolvedTimespans: Array<{ timespan: Timespan; date: Date }>,
): TimespanSlot[] {
	const slots: TimespanSlot[] = [];

	// Each resolved timespan already has its date - no need to re-resolve
	for (const { timespan, date } of resolvedTimespans) {
		slots.push({
			date,
			durationMinutes: Math.floor(timespan.duration / (1000 * 60)),
			startMinutes: timespan.start,
			timespan,
		});
	}

	// Sort chronologically
	return slots.sort((a, b) => {
		const dateCompare = a.date.getTime() - b.date.getTime();
		if (dateCompare !== 0) return dateCompare;
		return a.startMinutes - b.startMinutes;
	});
}

/** Allocates activities to time slots based on preference scoring and priority order */
function allocateActivitiesToTimespans(
	activitiesAndDurations: ActivitiesAndResolvedDurations,
	availableSlots: TimespanSlot[],
): Map<string, ActivityAllocation[]> {
	const allocations = new Map<string, ActivityAllocation[]>();

	// Create working copy that we'll mutate as we allocate
	const workingSlots = availableSlots.map((slot) => ({ ...slot }));

	// Process each activity in priority order
	for (const [activity, durationMs] of activitiesAndDurations) {
		const durationMinutes = Math.floor(durationMs / (1000 * 60));
		let remainingMinutes = durationMinutes;
		const activityAllocations: ActivityAllocation[] = [];

		// Filter slots that still have capacity
		const slotsWithCapacity = workingSlots.filter(
			(slot) => slot.durationMinutes > 0,
		);

		// Score and sort slots for this activity (best matches first)
		const scoredSlots = slotsWithCapacity
			.map((slot) => ({
				score: scoreTimespanForActivity(slot, activity),
				slot,
			}))
			.sort((a, b) => b.score - a.score);

		// Allocate to best-scoring slots until activity duration is fulfilled
		for (const { slot } of scoredSlots) {
			if (remainingMinutes <= 0) break;

			const toAllocate = Math.min(slot.durationMinutes, remainingMinutes);
			const endMinutes = slot.startMinutes + toAllocate;

			// Format date for display (include date if activity spans multiple days)
			const dateStr = dateFns.format(slot.date, "EEE, MMM d");
			const timeSpanStr = `${minutesToTimeString(slot.startMinutes)} - ${minutesToTimeString(endMinutes)}`;
			const fullTimespanString = `${dateStr}: ${timeSpanStr}`;

			activityAllocations.push({
				activity,
				date: slot.date,
				durationMinutes: toAllocate,
				startMinutes: slot.startMinutes,
				timespanString: fullTimespanString,
			});

			// Update slot capacity (consumes the slot)
			slot.startMinutes += toAllocate;
			slot.durationMinutes -= toAllocate;
			remainingMinutes -= toAllocate;
		}

		allocations.set(activity.id, activityAllocations);
	}

	return allocations;
}

/** Converts raw activity allocations into the final result format */
function formatAllocationsForResult(
	activityAllocations: Map<string, ActivityAllocation[]>,
): Map<
	string,
	{
		activity: Activity;
		timespanStrings: string[];
		allocatedMinutes: number;
	}
> {
	const allocations = new Map<
		string,
		{
			activity: Activity;
			timespanStrings: string[];
			allocatedMinutes: number;
		}
	>();

	for (const [activityId, allocs] of activityAllocations.entries()) {
		const activity = allocs[0]?.activity;
		if (!activity) continue;

		allocations.set(activityId, {
			activity,
			allocatedMinutes: allocs.reduce((sum, a) => sum + a.durationMinutes, 0),
			timespanStrings: allocs.map((a) => a.timespanString),
		});
	}

	return allocations;
}

export function generateTimetable(
	activities: ActivityCollection,
	timespans: TimespanCollection,
	timeRange: TimeRange,
): TimetableResult {
	// Step 1: Resolve all timespans within the time range
	const resolvedTimespansWithinTimeRange = [
		...getResolvedTimespansWithinTimeRange(timespans, timeRange),
	];

	const totalResolvedTimespanTime = getTotalTimeFromResolvedTimespans(
		resolvedTimespansWithinTimeRange,
	);

	// Step 2: Sort activities by priority
	const sortedActivities = sortActivitesByPriorityInDescendingOrder([
		...activities.values,
	]);

	// Step 3: Remove activities that don't fit minimum requirements
	const { kept: trimmedActivites, excluded: excludedActivities } =
		removeActivitiesUntilMinTimesFitAllocation(
			sortedActivities,
			totalResolvedTimespanTime,
		);

	// Step 4: Calculate actual durations for each activity
	const activitiesAndResolvedDurations = calculateActivityDurations(
		trimmedActivites,
		totalResolvedTimespanTime,
	);

	// Step 5: Create time slots from resolved timespans
	const availableSlots = createTimespanSlots(resolvedTimespansWithinTimeRange);

	// Step 6: Allocate activities to slots
	const activityAllocations = allocateActivitiesToTimespans(
		activitiesAndResolvedDurations,
		availableSlots,
	);

	// Step 7: Format allocations for result
	const allocations = formatAllocationsForResult(activityAllocations);

	// Step 8: Calculate unused time
	const totalAllocatedMinutes = Array.from(allocations.values()).reduce(
		(sum, alloc) => sum + alloc.allocatedMinutes,
		0,
	);
	const unusedMinutes =
		Math.floor(totalResolvedTimespanTime / (1000 * 60)) - totalAllocatedMinutes;

	return {
		allocations,
		unallocated: [...excludedActivities],
		unusedMinutes,
	};
}
