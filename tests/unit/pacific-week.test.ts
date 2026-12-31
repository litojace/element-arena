import { describe, expect, it } from "vitest";
import {
  addDays,
  pacificWeek,
  rotate,
} from "../../packages/shared/src/pacific-week";
import {
  nextPacificDayAt,
  pacificDate,
} from "../../packages/shared/src/raid-roster";

const weekAt = (iso: string) => pacificWeek(pacificDate(new Date(iso))).week;

describe("the Pacific week", () => {
  it("runs Monday to Sunday", () => {
    for (let i = 0; i < 7; i++)
      expect(pacificWeek(addDays("2026-12-28", i))).toEqual({
        week: "2026-12-28",
        end: "2027-01-04",
        index: 51,
      });
    expect(pacificWeek("2027-01-04").index).toBe(52);
    expect(pacificWeek("2025-12-29").index).toBe(-1);
  });
  it("turns at midnight in Pacific time, in winter and in summer", () => {
    expect(weekAt("2027-01-04T07:59:59Z")).toBe("2026-12-28");
    expect(weekAt("2027-01-04T08:00:00Z")).toBe("2027-01-04");
    expect(weekAt("2026-07-06T06:59:59Z")).toBe("2026-06-29");
    expect(weekAt("2026-07-06T07:00:00Z")).toBe("2026-07-06");
  });
  it("turns at midnight in the weeks the clocks change too", () => {
    // 8 March 2026 lasts 23 hours, 1 November 25: the Mondays after them
    // start 167 and 169 hours after the Mondays before.
    const start = (monday: string) =>
      nextPacificDayAt(new Date(`${addDays(monday, -1)}T20:00:00Z`));
    for (const [monday, hours] of [
      ["2026-03-02", 167],
      ["2026-10-26", 169],
      ["2026-05-04", 168],
    ] as const) {
      const next = addDays(monday, 7),
        ms = Math.round(start(next) / 1000) * 1000;
      expect(Math.round((start(next) - start(monday)) / 3_600_000)).toBe(hours);
      expect(weekAt(new Date(ms - 2000).toISOString())).toBe(monday);
      expect(weekAt(new Date(ms + 2000).toISOString())).toBe(next);
    }
  });
  it("rotates before its first week as well as after", () => {
    expect(
      [-3, -2, -1, 0, 1, 2, 3].map((i) => rotate("abc".split(""), i)),
    ).toEqual(["a", "b", "c", "a", "b", "c", "a"]);
  });
});
