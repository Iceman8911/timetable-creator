import { ReactiveMap } from "@solid-primitives/map";
import * as v from "valibot";
import { getRandomUUID } from "~/utils/random";
import {
	NumberBetweenZeroAndOneInclusivelySchema,
	type OccurenceFrequencySchema,
} from "./shared";
import type { DayOfWeekSchema } from "./timespan";

export const ActivityPrioritySchema = v.union([
	v.literal("lowest"),
	v.literal("low"),
	v.literal("normal"),
	v.literal("high"),
	v.literal("highest"),
]);
export type ActivityPrioritySchema = v.InferOutput<
	typeof ActivityPrioritySchema
>;

export const ActivityTimeSchema = v.variant("type", [
	v.object({
		/** Time in raw milliseconds */
		time: v.number(),
		type: v.literal("time"),
	}),
	v.object({
		/** Time as a ratio from 0 to 1 inclusively */
		ratio: NumberBetweenZeroAndOneInclusivelySchema,
		type: v.literal("ratio"),
	}),
]);
export type ActivityTimeSchema = v.InferOutput<typeof ActivityTimeSchema>;

export const TimeOfDaySchema = v.union([
	v.literal("early-morning"), // 5-8 AM
	v.literal("morning"), // 8-12 PM
	v.literal("afternoon"), // 12-5 PM
	v.literal("evening"), // 5-9 PM
	v.literal("night"), // 9 PM-12 AM
	v.literal("late-night"), // 12-5 AM
	v.literal("any-time"),
]);
export type TimeOfDaySchema = v.InferOutput<typeof TimeOfDaySchema>;

export type ActivityProps = Readonly<{
	id: string;

	/**
	 *
	 * @default "???"
	 */
	name: string;

	/** Higher priority activities occur earlier with more time allocated.
	 *
	 * @default "normal"
	 */
	priority: ActivityPrioritySchema;

	/** The minimum amount of time an activity *may* last.
	 *
	 * If this amount of time cannot reasonably be allocated and / or it is incompatible with the existing `maxTime` properties, it may be ignored.
	 *
	 * @default { time: 0, type: "time" }
	 */
	minTime: ActivityTimeSchema;

	/** The maximum amount of time an activity *may* last.
	 *
	 * Has more priority that the `minTime` and `idealTime` properties if also present.
	 *
	 * @default { time: Infinity, type: "time" }
	 */
	maxTime: ActivityTimeSchema;

	/** The ideal amount of time an activity *may* last.
	 *
	 * Has less priority than the `minTime` and `maxTime` properties if also present.
	 *
	 * @default { ratio: 1, type: "ratio" }
	 */
	idealTime: ActivityTimeSchema;

	/** How often this activity should occur in the schedule.
	 *
	 * @default "weekly"
	 *
	 */
	frequency: OccurenceFrequencySchema;

	/** Preferred days of the week for this activity. Empty array means any day.
	 *
	 * @default []
	 */
	preferredDays: DayOfWeekSchema[];

	/** Preferred time of day for this activity.
	 *
	 * @default "any-time"
	 */
	preferredTimeOfDay: TimeOfDaySchema;

	/** Whether this activity can be split into multiple smaller sessions.
	 *
	 * @default false
	 */
	isSplittable: boolean;

	// /** How flexible this activity is for rescheduling (between 0-1 inclusively. 0 = rigid, 1 = very flexible).
	//  *
	//  * Used by scheduling algorithm to determine which activities to move when conflicts arise.
	//  *
	//  * @default 0.5
	//  */
	// flexibility: NumberBetweenZeroAndOneInclusivelySchema;

	/** Optional tags for grouping and balancing different types of activities.
	 *
	 * @default []
	 */
	tags: ReadonlyArray<string>;
}>;

function formatActivityTime(time: ActivityTimeSchema) {
	if (time.type === "time") {
		const hours = Math.floor(time.time / (1000 * 60 * 60));
		const minutes = Math.floor((time.time % (1000 * 60 * 60)) / (1000 * 60));

		if (hours === 0) return `${minutes}m`;
		if (minutes === 0) return `${hours}h`;
		return `${hours}h ${minutes}m` as const;
	}
	return `${Math.round(time.ratio * 100)}%` as const;
}

/** Anything the user wants to do in their leisurre time */
export class Activity implements ActivityProps {
	id: string;
	name: string;
	priority: ActivityPrioritySchema;
	minTime: ActivityTimeSchema;
	maxTime: ActivityTimeSchema;
	idealTime: ActivityTimeSchema;
	frequency: OccurenceFrequencySchema;
	preferredDays: DayOfWeekSchema[];
	preferredTimeOfDay: TimeOfDaySchema;
	isSplittable: boolean;
	// flexibility: NumberBetweenZeroAndOneInclusivelySchema;
	tags: ReadonlyArray<string>;

	constructor(arg: Partial<ActivityProps>) {
		this.id = arg.id ?? getRandomUUID();
		this.name = arg.name ?? "???";
		this.priority = arg.priority ?? "normal";
		this.minTime = arg.minTime ?? { time: 0, type: "time" };
		this.maxTime = arg.maxTime ?? { time: Infinity, type: "time" };
		this.idealTime = arg.idealTime ?? { ratio: 1, type: "ratio" };
		this.frequency = arg.frequency ?? "weekly";
		this.preferredDays = arg.preferredDays ?? [];
		this.preferredTimeOfDay = arg.preferredTimeOfDay ?? "any-time";
		this.isSplittable = arg.isSplittable ?? false;
		// this.flexibility = arg.flexibility ?? 0.5;
		this.tags = arg.tags ?? [];
	}

	get minTimeString() {
		return formatActivityTime(this.minTime);
	}

	get idealTimeString() {
		return formatActivityTime(this.idealTime);
	}

	get maxTimeString() {
		return formatActivityTime(this.maxTime);
	}

	realMinTime(refTime: number) {
		return this.minTime.type === "time"
			? this.minTime.time
			: this.minTime.ratio * refTime;
	}

	realMaxTime(refTime: number) {
		return this.maxTime.type === "time"
			? this.maxTime.time
			: this.maxTime.ratio * refTime;
	}

	realidealTime(refTime: number) {
		return this.idealTime.type === "time"
			? this.idealTime.time
			: this.idealTime.ratio * refTime;
	}
}

export class ActivityCollection {
	private _activities = new ReactiveMap<string, Activity>();

	get values() {
		return this._activities.values();
	}

	addActivities(
		...activites: ReadonlyArray<Partial<ActivityProps> | Activity>
	): void {
		for (const activity of activites) {
			const resolvedActivity = new Activity(activity);

			this._activities.set(resolvedActivity.id, resolvedActivity);
		}
	}

	removeActivities(...ids: ReadonlyArray<string>): void {
		for (const id of ids) {
			this._activities.delete(id);
		}
	}

	getActivities(
		arg:
			| { type: "id"; id: string }
			| {
					/** The results will be all the activities that have ALL the tags listed  */
					type: "tags";
					tags: ReadonlyArray<string>;
			  }
			| { type: "priority"; priority: ActivityPrioritySchema },
	): IteratorObject<Activity> {
		switch (arg.type) {
			case "id": {
				const possibleActivity = this._activities.get(arg.id);

				return Iterator.from(possibleActivity ? [possibleActivity] : []);
			}
			case "tags": {
				const tagsToLookFor: ReadonlySet<string> = new Set(arg.tags);

				return this.values.filter((val) => {
					const tagsToSearchIn: ReadonlySet<string> = new Set(val.tags);

					const tagsInBoth: ReadonlySet<string> =
						tagsToSearchIn.intersection(tagsToLookFor);

					return tagsInBoth.size === tagsToLookFor.size;
				});
			}
			case "priority": {
				return this.values.filter((val) => val.priority === arg.priority);
			}
		}
	}
}
