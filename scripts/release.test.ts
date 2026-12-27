import { describe, expect, it } from "vitest";
import { nextVersion } from "./release.ts";

describe("nextVersion", () => {
  const december = new Date(2026, 11, 25);

  it.each([
    [[], "26.12"],
    [["26.8"], "26.12"],
    [["26.1", "26.1.1"], "26.12"],
    [["26.12"], "26.12.1"],
    [["26.12", "26.12.9", "26.12.10"], "26.12.11"],
    [["v26.12", "backup"], "26.12"],
  ])("after %j comes %s", (tags, expected) => {
    expect(nextVersion(tags, december)).toBe(expected);
  });

  it("does not pad the month", () => {
    expect(nextVersion(["26.12"], new Date(2027, 0, 4))).toBe("27.1");
  });
});
