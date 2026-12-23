import { describe, expect, it } from "vitest";
import { lateVerdict, tooLate } from "../../scripts/instagram/late.mjs";

// publish.mjs reported every story of the past week as "LATE, not posted"
// (22 Dec): the API lists live stories only, and a story lives a day.
const HOUR = 3600_000;
const DUE = Date.parse("2026-12-21T11:40:00-08:00");
const after = (hours: number) => DUE + hours * HOUR;

describe("an Instagram item past its time", () => {
  it("never calls a story missed once its day is over", () => {
    for (const hours of [24, 30, 100])
      expect(lateVerdict({ kind: "story" }, DUE, after(hours))).toBe("unknown");
    expect(lateVerdict({ kind: "story" }, DUE, after(21))).toBe("missed");
  });

  it("still tells of a missed post or Reel for a week, then drops it", () => {
    for (const kind of ["feed", "carousel", "reel"]) {
      expect(lateVerdict({ kind }, DUE, after(50)), kind).toBe("missed");
      expect(lateVerdict({ kind }, DUE, after(7 * 24)), kind).toBeNull();
    }
    expect(lateVerdict({ kind: "story" }, DUE, after(7 * 24))).toBeNull();
  });

  it("posts a story up to 20 hours late, the rest up to 48, a repost a week", () => {
    expect(tooLate({ kind: "story" }, DUE, after(20))).toBe(false);
    expect(tooLate({ kind: "story" }, DUE, after(20.1))).toBe(true);
    expect(tooLate({ kind: "reel" }, DUE, after(48))).toBe(false);
    expect(tooLate({ kind: "reel" }, DUE, after(48.1))).toBe(true);
    const repost = { kind: "reel", repostOf: "x" };
    expect(tooLate(repost, DUE, after(7 * 24))).toBe(false);
  });
});
