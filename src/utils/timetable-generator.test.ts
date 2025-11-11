import { describe, expect, it } from "vitest";
import { Activity, ActivityCollection } from "~/models/activity";
import { Timespan, TimespanCollection } from "~/models/timespan";
import { generateTimetable } from "./timetable-generator";

describe("generateTimetable", () => {
	describe("basic allocation", () => {
		it("should allocate a single activity to a single timespan", () => {
			const activities = new ActivityCollection();
			activities.addActivities({
				maxTime: { time: 60 * 60 * 1000, type: "time" }, // 60 min
				minTime: { time: 30 * 60 * 1000, type: "time" }, // 30 min
				name: "Reading",
				preferredTimeOfDay: "any-time",
				priority: "high",
			});

			const timespans = new TimespanCollection();
			timespans.addTimespan({
				end: "10:00 AM",
				freq: "daily",
				refDate: new Date("2024-01-15"),
				start: "09:00 AM",
				type: "12hr",
			});

			const result = generateTimetable(activities, timespans, {
				end: new Date("2024-01-15"),
				start: new Date("2024-01-15"),
			});

			expect(result.unallocated).toHaveLength(0);
			expect(result.allocations.size).toBe(1);

			const allocation = Array.from(result.allocations.values())[0];
			expect(allocation?.activity.name).toBe("Reading");
			expect(allocation?.allocatedMinutes).toBeGreaterThanOrEqual(30);
			expect(allocation?.timespanStrings).toHaveLength(1);
		});

		it("should split activity across multiple timespans", () => {
			const activities = new ActivityCollection();
			activities.addActivities({
				maxTime: { time: 180 * 60 * 1000, type: "time" }, // 180 min
				minTime: { time: 120 * 60 * 1000, type: "time" }, // 120 min
				name: "Coding",
				preferredTimeOfDay: "any-time",
				priority: "highest",
			});

			const timespans = new TimespanCollection();
			timespans.addTimespan(
				{
					end: "10:00 AM",
					freq: "daily",
					refDate: new Date("2024-01-15"),
					start: "09:00 AM",
					type: "12hr",
				},
				{
					end: "04:00 PM",
					freq: "daily",
					refDate: new Date("2024-01-15"),
					start: "02:00 PM",
					type: "12hr",
				},
			);

			const result = generateTimetable(activities, timespans, {
				end: new Date("2024-01-15"),
				start: new Date("2024-01-15"),
			});

			const allocation = Array.from(result.allocations.values())[0];
			expect(allocation?.timespanStrings.length).toBeGreaterThan(1);
			expect(allocation?.allocatedMinutes).toBeGreaterThanOrEqual(120);
		});
	});

	describe("priority-based allocation", () => {
		it("should allocate higher priority activities first", () => {
			const activities = new ActivityCollection();
			activities.addActivities(
				{
					maxTime: { time: 60 * 60 * 1000, type: "time" },
					minTime: { time: 30 * 60 * 1000, type: "time" },
					name: "Exercise",
					preferredTimeOfDay: "morning",
					priority: "highest",
				},
				{
					maxTime: { time: 60 * 60 * 1000, type: "time" },
					minTime: { time: 30 * 60 * 1000, type: "time" },
					name: "Gaming",
					preferredTimeOfDay: "morning",
					priority: "low",
				},
			);

			const timespans = new TimespanCollection();
			timespans.addTimespan({
				end: "09:00 AM",
				freq: "daily",
				refDate: new Date("2024-01-15"),
				start: "08:00 AM",
				type: "12hr",
			});

			const result = generateTimetable(activities, timespans, {
				end: new Date("2024-01-15"),
				start: new Date("2024-01-15"),
			});

			const exerciseAlloc = Array.from(result.allocations.values()).find(
				(a) => a.activity.name === "Exercise",
			);
			const gamingAlloc = Array.from(result.allocations.values()).find(
				(a) => a.activity.name === "Gaming",
			);

			// Higher priority activity should get all or most of the time
			expect(exerciseAlloc?.allocatedMinutes).toBeGreaterThanOrEqual(30);
			expect(gamingAlloc?.allocatedMinutes).toBeLessThanOrEqual(30);
		});

		it("should distribute extra time to highest priority activities first", () => {
			const activities = new ActivityCollection();
			activities.addActivities(
				{
					maxTime: { time: 90 * 60 * 1000, type: "time" },
					minTime: { time: 30 * 60 * 1000, type: "time" },
					name: "Study",
					preferredTimeOfDay: "any-time",
					priority: "highest",
				},
				{
					maxTime: { time: 60 * 60 * 1000, type: "time" },
					minTime: { time: 30 * 60 * 1000, type: "time" },
					name: "Hobby",
					preferredTimeOfDay: "any-time",
					priority: "normal",
				},
			);

			const timespans = new TimespanCollection();
			timespans.addTimespan({
				end: "12:00 PM", // 180 min total
				freq: "daily",
				refDate: new Date("2024-01-15"),
				start: "09:00 AM",
				type: "12hr",
			});

			const result = generateTimetable(activities, timespans, {
				end: new Date("2024-01-15"),
				start: new Date("2024-01-15"),
			});

			const studyAlloc = Array.from(result.allocations.values()).find(
				(a) => a.activity.name === "Study",
			);
			const hobbyAlloc = Array.from(result.allocations.values()).find(
				(a) => a.activity.name === "Hobby",
			);

			// Study should max out at 90 min, Hobby gets remaining
			expect(studyAlloc?.allocatedMinutes).toBe(90);
			expect(hobbyAlloc?.allocatedMinutes).toBeGreaterThanOrEqual(30);
		});
	});

	describe("activity removal", () => {
		it("should exclude lowest priority activities when min times don't fit", () => {
			const activities = new ActivityCollection();
			activities.addActivities(
				{
					maxTime: { time: 60 * 60 * 1000, type: "time" },
					minTime: { time: 40 * 60 * 1000, type: "time" },
					name: "Important",
					priority: "highest",
				},
				{
					maxTime: { time: 60 * 60 * 1000, type: "time" },
					minTime: { time: 40 * 60 * 1000, type: "time" },
					name: "Optional",
					priority: "lowest",
				},
			);

			const timespans = new TimespanCollection();
			timespans.addTimespan({
				end: "10:00 AM", // Only 60 min, can't fit both min times
				freq: "daily",
				refDate: new Date("2024-01-15"),
				start: "09:00 AM",
				type: "12hr",
			});

			const result = generateTimetable(activities, timespans, {
				end: new Date("2024-01-15"),
				start: new Date("2024-01-15"),
			});

			expect(result.unallocated).toHaveLength(1);
			expect(result.unallocated[0]?.name).toBe("Optional");
			expect(result.allocations.size).toBe(1);

			const kept = Array.from(result.allocations.values())[0];
			expect(kept?.activity.name).toBe("Important");
		});
	});

	describe("preference matching", () => {
		it("should prefer time-of-day matching slots", () => {
			const activities = new ActivityCollection();
			activities.addActivities({
				maxTime: { time: 60 * 60 * 1000, type: "time" },
				minTime: { time: 30 * 60 * 1000, type: "time" },
				name: "Morning Exercise",
				preferredTimeOfDay: "morning",
				priority: "high",
			});

			const timespans = new TimespanCollection();
			timespans.addTimespan(
				{
					end: "10:00 AM", // Morning slot
					freq: "daily",
					refDate: new Date("2024-01-15"),
					start: "08:00 AM",
					type: "12hr",
				},
				{
					end: "08:00 PM", // Evening slot
					freq: "daily",
					refDate: new Date("2024-01-15"),
					start: "06:00 PM",
					type: "12hr",
				},
			);

			const result = generateTimetable(activities, timespans, {
				end: new Date("2024-01-15"),
				start: new Date("2024-01-15"),
			});

			const allocation = Array.from(result.allocations.values())[0];
			const timespanStr = allocation?.timespanStrings[0];

			// Should allocate to morning slot
			expect(timespanStr).toMatch(/AM/);
		});

		it("should prefer matching day of week", () => {
			const activities = new ActivityCollection();
			activities.addActivities({
				maxTime: { time: 60 * 60 * 1000, type: "time" },
				minTime: { time: 60 * 60 * 1000, type: "time" },
				name: "Weekly Meeting",
				preferredDays: ["Monday"],
				preferredTimeOfDay: "any-time",
				priority: "high",
			});

			const timespans = new TimespanCollection();
			timespans.addTimespan({
				end: "11:00 AM",
				freq: "daily",
				refDate: new Date("2024-01-15"), // Monday
				start: "09:00 AM",
				type: "12hr",
			});

			const result = generateTimetable(activities, timespans, {
				end: new Date("2024-01-17"), // Wednesday
				start: new Date("2024-01-15"), // Monday
			});

			const allocation = Array.from(result.allocations.values())[0];
			expect(allocation?.allocatedMinutes).toBe(60);
		});
	});

	describe("multiple timespans in range", () => {
		it("should handle weekly recurring timespans", () => {
			const activities = new ActivityCollection();
			activities.addActivities({
				maxTime: { time: 120 * 60 * 1000, type: "time" },
				minTime: { time: 30 * 60 * 1000, type: "time" },
				name: "Reading",
				preferredTimeOfDay: "any-time",
				priority: "normal",
			});

			const timespans = new TimespanCollection();
			timespans.addTimespan({
				end: "08:00 PM",
				freq: "weekly",
				refDate: new Date("2024-01-15"), // Monday
				start: "07:00 PM",
				type: "12hr",
			});

			const result = generateTimetable(activities, timespans, {
				end: new Date("2024-01-22"), // Week 2 Monday
				start: new Date("2024-01-15"), // Week 1 Monday
			});

			const allocation = Array.from(result.allocations.values())[0];
			// Should appear twice (week 1 and week 2)
			expect(allocation?.timespanStrings.length).toBeGreaterThanOrEqual(2);
		});

		it("should handle daily recurring timespans", () => {
			const activities = new ActivityCollection();
			activities.addActivities({
				maxTime: { time: 90 * 60 * 1000, type: "time" },
				minTime: { time: 15 * 60 * 1000, type: "time" },
				name: "Daily Task",
				preferredTimeOfDay: "any-time",
				priority: "normal",
			});

			const timespans = new TimespanCollection();
			timespans.addTimespan({
				end: "10:00 AM",
				freq: "daily",
				refDate: new Date("2024-01-15"),
				start: "09:00 AM",
				type: "12hr",
			});

			const result = generateTimetable(activities, timespans, {
				end: new Date("2024-01-17"), // 3 days (15th, 16th, 17th)
				start: new Date("2024-01-15"),
			});

			const allocation = Array.from(result.allocations.values())[0];
			// Should appear at least twice (may vary by date-fns interval behavior)
			expect(allocation?.timespanStrings.length).toBeGreaterThanOrEqual(2);
		});
	});

	describe("unused time tracking", () => {
		it("should report unused time when all activities reach maxTime", () => {
			const activities = new ActivityCollection();
			activities.addActivities({
				maxTime: { time: 60 * 60 * 1000, type: "time" }, // Max 60 min
				minTime: { time: 30 * 60 * 1000, type: "time" },
				name: "Short Task",
				preferredTimeOfDay: "any-time",
				priority: "normal",
			});

			const timespans = new TimespanCollection();
			timespans.addTimespan({
				end: "12:00 PM", // 180 min available
				freq: "daily",
				refDate: new Date("2024-01-15"),
				start: "09:00 AM",
				type: "12hr",
			});

			const result = generateTimetable(activities, timespans, {
				end: new Date("2024-01-15"),
				start: new Date("2024-01-15"),
			});

			// Should have 120 min unused (180 - 60)
			expect(result.unusedMinutes).toBe(120);
		});

		it("should report zero unused time when activities fill all available time", () => {
			const activities = new ActivityCollection();
			activities.addActivities(
				{
					maxTime: { time: 60 * 60 * 1000, type: "time" },
					minTime: { time: 30 * 60 * 1000, type: "time" },
					name: "Task A",
					priority: "high",
				},
				{
					maxTime: { time: 60 * 60 * 1000, type: "time" },
					minTime: { time: 30 * 60 * 1000, type: "time" },
					name: "Task B",
					priority: "normal",
				},
			);

			const timespans = new TimespanCollection();
			timespans.addTimespan({
				end: "11:00 AM", // 120 min
				freq: "daily",
				refDate: new Date("2024-01-15"),
				start: "09:00 AM",
				type: "12hr",
			});

			const result = generateTimetable(activities, timespans, {
				end: new Date("2024-01-15"),
				start: new Date("2024-01-15"),
			});

			expect(result.unusedMinutes).toBe(0);
		});
	});

	describe("edge cases", () => {
		it("should handle empty activities", () => {
			const activities = new ActivityCollection();
			const timespans = new TimespanCollection();
			timespans.addTimespan({
				end: "10:00 AM",
				freq: "daily",
				refDate: new Date("2024-01-15"),
				start: "09:00 AM",
				type: "12hr",
			});

			const result = generateTimetable(activities, timespans, {
				end: new Date("2024-01-15"),
				start: new Date("2024-01-15"),
			});

			expect(result.allocations.size).toBe(0);
			expect(result.unallocated).toHaveLength(0);
			expect(result.unusedMinutes).toBe(60);
		});

		it("should handle empty timespans", () => {
			const activities = new ActivityCollection();
			activities.addActivities({
				maxTime: { time: 60 * 60 * 1000, type: "time" },
				minTime: { time: 30 * 60 * 1000, type: "time" },
				name: "Task",
				priority: "normal",
			});

			const timespans = new TimespanCollection();

			const result = generateTimetable(activities, timespans, {
				end: new Date("2024-01-15"),
				start: new Date("2024-01-15"),
			});

			expect(result.allocations.size).toBe(0);
			expect(result.unallocated).toHaveLength(1);
			expect(result.unusedMinutes).toBe(0);
		});

		it("should handle activity with zero minTime", () => {
			const activities = new ActivityCollection();
			activities.addActivities({
				maxTime: { time: 30 * 60 * 1000, type: "time" },
				minTime: { time: 0, type: "time" },
				name: "Optional Break",
				preferredTimeOfDay: "any-time",
				priority: "low",
			});

			const timespans = new TimespanCollection();
			timespans.addTimespan({
				end: "10:00 AM",
				freq: "daily",
				refDate: new Date("2024-01-15"),
				start: "09:00 AM",
				type: "12hr",
			});

			const result = generateTimetable(activities, timespans, {
				end: new Date("2024-01-15"),
				start: new Date("2024-01-15"),
			});

			expect(result.unallocated).toHaveLength(0);
			const allocation = Array.from(result.allocations.values())[0];
			expect(allocation?.allocatedMinutes).toBeGreaterThan(0);
		});

		it("should handle ratio-based time specifications", () => {
			const activities = new ActivityCollection();
			activities.addActivities({
				maxTime: { ratio: 0.75, type: "ratio" }, // 75% of total time
				minTime: { ratio: 0.25, type: "ratio" }, // 25% of total time
				name: "Flexible Task",
				preferredTimeOfDay: "any-time",
				priority: "normal",
			});

			const timespans = new TimespanCollection();
			timespans.addTimespan({
				end: "11:00 AM", // 120 min
				freq: "daily",
				refDate: new Date("2024-01-15"),
				start: "09:00 AM",
				type: "12hr",
			});

			const result = generateTimetable(activities, timespans, {
				end: new Date("2024-01-15"),
				start: new Date("2024-01-15"),
			});

			const allocation = Array.from(result.allocations.values())[0];
			// Should get between 25% (30 min) and 75% (90 min) of 120 min
			expect(allocation?.allocatedMinutes).toBeGreaterThanOrEqual(30);
			expect(allocation?.allocatedMinutes).toBeLessThanOrEqual(90);
		});
	});

	describe("realistic scenarios", () => {
		it("should handle a typical daily schedule", () => {
			const activities = new ActivityCollection();
			activities.addActivities(
				{
					maxTime: { time: 60 * 60 * 1000, type: "time" },
					minTime: { time: 30 * 60 * 1000, type: "time" },
					name: "Exercise",
					preferredTimeOfDay: "early-morning",
					priority: "highest",
				},
				{
					maxTime: { time: 240 * 60 * 1000, type: "time" },
					minTime: { time: 180 * 60 * 1000, type: "time" },
					name: "Work",
					preferredTimeOfDay: "morning",
					priority: "high",
				},
				{
					maxTime: { time: 90 * 60 * 1000, type: "time" },
					minTime: { time: 30 * 60 * 1000, type: "time" },
					name: "Hobby",
					preferredTimeOfDay: "evening",
					priority: "normal",
				},
				{
					maxTime: { time: 60 * 60 * 1000, type: "time" },
					minTime: { time: 15 * 60 * 1000, type: "time" },
					name: "Reading",
					preferredTimeOfDay: "night",
					priority: "low",
				},
			);

			const timespans = new TimespanCollection();
			timespans.addTimespan(
				{
					end: "08:00 AM",
					freq: "daily",
					refDate: new Date("2024-01-15"),
					start: "06:00 AM",
					type: "12hr",
				},
				{
					end: "01:00 PM",
					freq: "daily",
					refDate: new Date("2024-01-15"),
					start: "09:00 AM",
					type: "12hr",
				},
				{
					end: "10:00 PM",
					freq: "daily",
					refDate: new Date("2024-01-15"),
					start: "06:00 PM",
					type: "12hr",
				},
			);

			const result = generateTimetable(activities, timespans, {
				end: new Date("2024-01-15"),
				start: new Date("2024-01-15"),
			});

			expect(result.allocations.size).toBeGreaterThanOrEqual(3);
			expect(result.unallocated.length).toBeLessThanOrEqual(1);

			const exercise = Array.from(result.allocations.values()).find(
				(a) => a.activity.name === "Exercise",
			);
			const work = Array.from(result.allocations.values()).find(
				(a) => a.activity.name === "Work",
			);

			expect(exercise).toBeDefined();
			expect(work).toBeDefined();
			expect(exercise?.allocatedMinutes).toBeGreaterThanOrEqual(30);
			expect(work?.allocatedMinutes).toBeGreaterThanOrEqual(180);
		});
	});
});
