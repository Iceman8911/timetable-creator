import { describe, expect, it } from "vitest";
import { capitalizeString } from "./string";

describe("String manipulation", () => {
	it("should properly capitalize strings", () => {
		expect(capitalizeString("cow")).toBe("Cow");
	});

	it("should only capitalize the first word", () => {
		expect(capitalizeString("cow hat")).toBe("Cow hat");
	});

	it("should not affect numbers", () => {
		expect(capitalizeString("123cow")).toBe("123cow");
	});

	it("should not affect symbols", () => {
		expect(capitalizeString("@$!cow")).toBe("@$!cow");
	});
});
