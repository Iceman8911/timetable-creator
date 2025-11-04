import * as v from "valibot";
import { describe, expect, it } from "vitest";

import { OccurenceFrequencySchema } from "./shared";
import {
	TimeString12HourSchema,
	TimeString24HourSchema,
	TimespanCollection,
	TimespanTimeValueSchema,
} from "./timespan";

describe("TimespanCollection", () => {
	const mockDate = new Date("2024-01-15T10:00:00Z"); // Monday
	const mockFreq = v.parse(OccurenceFrequencySchema, "daily");

	it("should create an empty collection", () => {
		const collection = new TimespanCollection();
		expect([...collection.values]).toHaveLength(0);
	});

	describe("addTimespan", () => {
		it("should add timespan with 12-hour format", () => {
			const collection = new TimespanCollection();
			const start = v.parse(TimeString12HourSchema, "09:00 AM");
			const end = v.parse(TimeString12HourSchema, "05:00 PM");

			collection.addTimespan({
				end,
				freq: mockFreq,
				refDate: mockDate,
				start,
				type: "12hr",
			});

			const timespans = [...collection.values];
			expect(timespans).toHaveLength(1);
			expect(timespans[0]?.startTimeString).toBe<TimeString12HourSchema>(start);
			expect(timespans[0]?.endTimeString).toBe<TimeString12HourSchema>(end);
		});

		it("should add timespan with 24-hour format", () => {
			const collection = new TimespanCollection();
			const start = v.parse(TimeString24HourSchema, "09:00");
			const end = v.parse(TimeString24HourSchema, "17:00");

			collection.addTimespan({
				end,
				freq: mockFreq,
				refDate: mockDate,
				start,
				type: "24hr",
			});

			const timespans = [...collection.values];
			expect(timespans).toHaveLength(1);
			expect(timespans[0]?.startTimeString).toBe<TimeString12HourSchema>(
				"09:00 AM",
			);
			expect(timespans[0]?.endTimeString).toBe<TimeString12HourSchema>(
				"05:00 PM",
			);
		});

		it("should add timespan with number format", () => {
			const collection = new TimespanCollection();
			const start = v.parse(TimespanTimeValueSchema, 540); // 09:00
			const end = v.parse(TimespanTimeValueSchema, 1020); // 17:00

			collection.addTimespan({
				end,
				freq: mockFreq,
				refDate: mockDate,
				start,
				type: "number",
			});

			const timespans = [...collection.values];
			expect(timespans).toHaveLength(1);
			expect(timespans[0]?.start).toBe<TimespanTimeValueSchema>(start);
			expect(timespans[0]?.end).toBe<TimespanTimeValueSchema>(end);
		});

		it("should add multiple timespans", () => {
			const collection = new TimespanCollection();

			collection.addTimespan(
				{
					end: v.parse(TimeString12HourSchema, "12:00 PM"),
					freq: v.parse(OccurenceFrequencySchema, "weekly"),
					refDate: mockDate,
					start: v.parse(TimeString12HourSchema, "09:00 AM"),
					type: "12hr",
				},
				{
					end: v.parse(TimeString24HourSchema, "17:00"),
					freq: v.parse(OccurenceFrequencySchema, "monthly"),
					refDate: mockDate,
					start: v.parse(TimeString24HourSchema, "13:00"),
					type: "24hr",
				},
			);

			expect([...collection.values]).toHaveLength(2);
		});

		it("should add existing timespan object", () => {
			const collection = new TimespanCollection();

			// First create a timespan
			collection.addTimespan({
				end: v.parse(TimeString12HourSchema, "05:00 PM"),
				freq: mockFreq,
				refDate: mockDate,
				start: v.parse(TimeString12HourSchema, "09:00 AM"),
				type: "12hr",
			});

			const timespans = [...collection.values];
			const existingTimespan = timespans[0];
			expect(existingTimespan).toBeDefined();

			if (!existingTimespan) {
				throw new Error("Expected timespan to be defined");
			}

			const newCollection = new TimespanCollection();

			newCollection.addTimespan({
				timespan: existingTimespan,
				type: "timespan",
			});

			expect([...newCollection.values]).toHaveLength(1);
			expect([...newCollection.values][0]?.id).toBe(existingTimespan.id);
		});
	});

	describe("removeTimespans", () => {
		it("should remove timespan by id", () => {
			const collection = new TimespanCollection();

			collection.addTimespan({
				end: v.parse(TimeString12HourSchema, "05:00 PM"),
				freq: mockFreq,
				refDate: mockDate,
				start: v.parse(TimeString12HourSchema, "09:00 AM"),
				type: "12hr",
			});

			const timespans = [...collection.values];
			expect(timespans).toHaveLength(1);

			const timespan = timespans[0];
			expect(timespan).toBeDefined();

			if (!timespan) {
				throw new Error("Expected timespan to be defined");
			}

			collection.removeTimespans(timespan.id);
			expect([...collection.values]).toHaveLength(0);
		});

		it("should remove multiple timespans by id", () => {
			const collection = new TimespanCollection();

			collection.addTimespan(
				{
					end: v.parse(TimeString12HourSchema, "12:00 PM"),
					freq: v.parse(OccurenceFrequencySchema, "daily"),
					refDate: mockDate,
					start: v.parse(TimeString12HourSchema, "09:00 AM"),
					type: "12hr",
				},
				{
					end: v.parse(TimeString12HourSchema, "05:00 PM"),
					freq: v.parse(OccurenceFrequencySchema, "yearly"),
					refDate: mockDate,
					start: v.parse(TimeString12HourSchema, "01:00 PM"),
					type: "12hr",
				},
			);

			const timespans = [...collection.values];
			expect(timespans).toHaveLength(2);

			const firstTimespan = timespans[0];
			const secondTimespan = timespans[1];
			expect(firstTimespan).toBeDefined();
			expect(secondTimespan).toBeDefined();

			if (!firstTimespan || !secondTimespan) {
				throw new Error("Expected timespans to be defined");
			}

			collection.removeTimespans(firstTimespan.id, secondTimespan.id);
			expect([...collection.values]).toHaveLength(0);
		});

		it("should handle removal of non-existent id gracefully", () => {
			const collection = new TimespanCollection();

			collection.addTimespan({
				end: v.parse(TimeString12HourSchema, "05:00 PM"),
				freq: mockFreq,
				refDate: mockDate,
				start: v.parse(TimeString12HourSchema, "09:00 AM"),
				type: "12hr",
			});

			expect([...collection.values]).toHaveLength(1);
			collection.removeTimespans("non-existent-id");
			expect([...collection.values]).toHaveLength(1);
		});
	});

	describe("getTimespans", () => {
		it("should get timespan by id", () => {
			const collection = new TimespanCollection();

			collection.addTimespan({
				end: v.parse(TimeString12HourSchema, "05:00 PM"),
				freq: mockFreq,
				refDate: mockDate,
				start: v.parse(TimeString12HourSchema, "09:00 AM"),
				type: "12hr",
			});

			const timespans = [...collection.values];
			const timespan = timespans[0];
			expect(timespan).toBeDefined();

			if (!timespan) {
				throw new Error("Expected timespan to be defined");
			}

			const found = [
				...collection.getTimespans({ id: timespan.id, type: "id" }),
			];

			expect(found).toHaveLength(1);
			expect(found[0]?.id).toBe(timespan.id);
		});

		it("should return empty iterator for non-existent id", () => {
			const collection = new TimespanCollection();
			const found = [
				...collection.getTimespans({ id: "non-existent", type: "id" }),
			];
			expect(found).toHaveLength(0);
		});

		it("should get timespans by 12-hour start time", () => {
			const collection = new TimespanCollection();
			const startTime = v.parse(TimeString12HourSchema, "09:00 AM");

			collection.addTimespan(
				{
					end: v.parse(TimeString12HourSchema, "12:00 PM"),
					freq: v.parse(OccurenceFrequencySchema, "weekly"),
					refDate: mockDate,
					start: startTime,
					type: "12hr",
				},
				{
					end: v.parse(TimeString12HourSchema, "05:00 PM"),
					freq: v.parse(OccurenceFrequencySchema, "daily"),
					refDate: mockDate,
					start: v.parse(TimeString12HourSchema, "01:00 PM"),
					type: "12hr",
				},
			);

			const found = [
				...collection.getTimespans({ start: startTime, type: "12hour" }),
			];
			expect(found).toHaveLength(1);
			expect(found[0]?.startTimeString).toBe<TimeString12HourSchema>(startTime);
		});

		it("should get timespans by 12-hour end time", () => {
			const collection = new TimespanCollection();
			const endTime = v.parse(TimeString12HourSchema, "05:00 PM");

			collection.addTimespan(
				{
					end: endTime,
					freq: v.parse(OccurenceFrequencySchema, "monthly"),
					refDate: mockDate,
					start: v.parse(TimeString12HourSchema, "09:00 AM"),
					type: "12hr",
				},
				{
					end: v.parse(TimeString12HourSchema, "03:00 PM"),
					freq: v.parse(OccurenceFrequencySchema, "weekly"),
					refDate: mockDate,
					start: v.parse(TimeString12HourSchema, "01:00 PM"),
					type: "12hr",
				},
			);

			const found = [
				...collection.getTimespans({ end: endTime, type: "12hour" }),
			];
			expect(found).toHaveLength(1);
			expect(found[0]?.endTimeString).toBe<TimeString12HourSchema>(endTime);
		});

		it("should get timespans by 12-hour start and end time", () => {
			const collection = new TimespanCollection();
			const startTime = v.parse(TimeString12HourSchema, "09:00 AM");
			const endTime = v.parse(TimeString12HourSchema, "05:00 PM");

			collection.addTimespan(
				{
					end: endTime,
					freq: v.parse(OccurenceFrequencySchema, "daily"),
					refDate: mockDate,
					start: startTime,
					type: "12hr",
				},
				{
					end: v.parse(TimeString12HourSchema, "03:00 PM"),
					freq: v.parse(OccurenceFrequencySchema, "once"),
					refDate: mockDate,
					start: startTime,
					type: "12hr",
				},
			);

			const found = [
				...collection.getTimespans({
					end: endTime,
					start: startTime,
					type: "12hour",
				}),
			];
			expect(found).toHaveLength(1);
			expect(found[0]?.startTimeString).toBe<TimeString12HourSchema>(startTime);
			expect(found[0]?.endTimeString).toBe<TimeString12HourSchema>(endTime);
		});

		it("should get timespans by 24-hour times", () => {
			const collection = new TimespanCollection();
			const startTime = v.parse(TimeString24HourSchema, "09:00");

			collection.addTimespan({
				end: v.parse(TimeString24HourSchema, "17:00"),
				freq: v.parse(OccurenceFrequencySchema, "yearly"),
				refDate: mockDate,
				start: startTime,
				type: "24hr",
			});

			const found = [
				...collection.getTimespans({ start: startTime, type: "24hour" }),
			];
			expect(found).toHaveLength(1);
		});

		it("should get timespans that occur on specific date", () => {
			const collection = new TimespanCollection();
			const queryDate = new Date("2024-01-15T00:00:00Z"); // Same day as mockDate

			collection.addTimespan(
				{
					end: v.parse(TimeString12HourSchema, "05:00 PM"),
					freq: v.parse(OccurenceFrequencySchema, "daily"),
					refDate: mockDate,
					start: v.parse(TimeString12HourSchema, "09:00 AM"),
					type: "12hr",
				},
				{
					end: v.parse(TimeString12HourSchema, "02:00 PM"),
					freq: v.parse(OccurenceFrequencySchema, "once"),
					refDate: new Date("2024-01-16T00:00:00Z"), // Different day
					start: v.parse(TimeString12HourSchema, "10:00 AM"),
					type: "12hr",
				},
			);

			const found = [
				...collection.getTimespans({ date: queryDate, type: "occursOn" }),
			];
			expect(found).toHaveLength(1); // Only the daily one should match
		});

		it("should get timespans within date range", () => {
			const collection = new TimespanCollection();
			const startDate = new Date("2024-01-15T00:00:00Z");
			const endDate = new Date("2024-01-17T00:00:00Z");

			collection.addTimespan(
				{
					end: v.parse(TimeString12HourSchema, "05:00 PM"),
					freq: v.parse(OccurenceFrequencySchema, "once"),
					refDate: mockDate, // Within range
					start: v.parse(TimeString12HourSchema, "09:00 AM"),
					type: "12hr",
				},
				{
					end: v.parse(TimeString12HourSchema, "02:00 PM"),
					freq: v.parse(OccurenceFrequencySchema, "once"),
					refDate: new Date("2024-01-20T00:00:00Z"), // Outside range
					start: v.parse(TimeString12HourSchema, "10:00 AM"),
					type: "12hr",
				},
			);

			const found = [
				...collection.getTimespans({
					end: endDate,
					start: startDate,
					type: "range",
				}),
			];
			expect(found).toHaveLength(1);
		});

		it("should handle empty results for all query types", () => {
			const collection = new TimespanCollection();

			expect([
				...collection.getTimespans({ id: "non-existent", type: "id" }),
			]).toHaveLength(0);
			expect([
				...collection.getTimespans({
					start: v.parse(TimeString12HourSchema, "09:00 AM"),
					type: "12hour",
				}),
			]).toHaveLength(0);
			expect([
				...collection.getTimespans({
					start: v.parse(TimeString24HourSchema, "09:00"),
					type: "24hour",
				}),
			]).toHaveLength(0);
			expect([
				...collection.getTimespans({
					date: mockDate,
					type: "occursOn",
				}),
			]).toHaveLength(0);
			expect([
				...collection.getTimespans({
					end: new Date(),
					start: mockDate,
					type: "range",
				}),
			]).toHaveLength(0);
		});
	});

	describe("edge cases and type safety", () => {
		it("should maintain type safety with branded types", () => {
			const collection = new TimespanCollection();
			const start = v.parse(TimespanTimeValueSchema, 540); // 09:00
			const end = v.parse(TimespanTimeValueSchema, 1020); // 17:00

			collection.addTimespan({
				end,
				freq: v.parse(OccurenceFrequencySchema, "weekly"),
				refDate: mockDate,
				start,
				type: "number",
			});

			const timespans = [...collection.values];
			const timespan = timespans[0];
			expect(timespan).toBeDefined();

			if (!timespan) {
				throw new Error("Expected timespan to be defined");
			}

			expect(timespan.start).toBe<TimespanTimeValueSchema>(start);
			expect(timespan.end).toBe<TimespanTimeValueSchema>(end);
			expect(timespan.freq).toBe("weekly");
		});

		it("should handle boundary time values", () => {
			const collection = new TimespanCollection();

			collection.addTimespan({
				end: v.parse(TimeString12HourSchema, "11:59 PM"), // Almost midnight next day
				freq: v.parse(OccurenceFrequencySchema, "daily"),
				refDate: mockDate,
				start: v.parse(TimeString12HourSchema, "12:00 AM"), // Midnight
				type: "12hr",
			});

			const timespans = [...collection.values];
			const timespan = timespans[0];
			expect(timespan).toBeDefined();

			if (!timespan) {
				throw new Error("Expected timespan to be defined");
			}

			expect(timespan.startTimeString).toBe<TimeString12HourSchema>("12:00 AM");
			expect(timespan.endTimeString).toBe<TimeString12HourSchema>("11:59 PM");
		});

		it("should work with all occurrence frequencies", () => {
			const collection = new TimespanCollection();
			const frequencies = [
				"once",
				"daily",
				"weekly",
				"monthly",
				"yearly",
			] as const;

			for (const freq of frequencies) {
				collection.addTimespan({
					end: v.parse(TimeString12HourSchema, "05:00 PM"),
					freq: v.parse(OccurenceFrequencySchema, freq),
					refDate: mockDate,
					start: v.parse(TimeString12HourSchema, "09:00 AM"),
					type: "12hr",
				});
			}

			expect([...collection.values]).toHaveLength(frequencies.length);
		});
	});
});
