import { describe, expect, it } from "vitest";
import { getRandomUUID } from "./random";

describe("Random :3", () => {
	it("should return random strings", () => {
		const randomStrings: ReadonlyArray<string> = Array.from(
			{ length: 1_000 },
			getRandomUUID,
		);

		for (const string of randomStrings) {
			expect(randomStrings.filter((str) => str === string).length).toBe(1);
		}
	});
});
