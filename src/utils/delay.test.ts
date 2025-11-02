import { describe, expect, it } from "vitest";
import { waitTillEndOfTick } from "./delay";

describe("Delays", () => {
	it("should run the callback after other synchronous operations", () => {
		let text = "";
		const syncText = "Synchronous";
		const delayedText = "Delayed Message";

		waitTillEndOfTick(() => {
			text = delayedText;
		});

		waitTillEndOfTick(() => {
			expect(text).toBe(delayedText);
		});

		expect(text).toBe("");

		text = syncText;

		expect(text).toBe(syncText);
	});
});
