import { describe, expect, it } from "vitest";
import {
  GOLDEN_HOUR,
  goldenHour,
  goldenHourOn,
} from "../../packages/shared/src/golden-hour";
import { goldenClock } from "../../apps/client/src/lobby-screen";

// Golden Hour: Friday to Sunday, 6 to 9 PM Pacific (the database's
// arena_golden_hour agrees: tests/integration/mythic-shards.test.ts).
describe("Golden Hour", () => {
  it("is on Friday to Sunday evenings, Pacific, whatever the clock change", () => {
    expect(goldenHourOn(Date.parse("2026-12-04T18:00:00-08:00"))).toBe(true);
    expect(goldenHourOn(Date.parse("2026-12-04T17:59:59-08:00"))).toBe(false);
    expect(goldenHourOn(Date.parse("2026-12-06T20:59:00-08:00"))).toBe(true);
    expect(goldenHourOn(Date.parse("2026-12-06T21:00:00-08:00"))).toBe(false);
    expect(goldenHourOn(Date.parse("2026-12-07T19:00:00-08:00"))).toBe(false);
    expect(goldenHourOn(Date.parse("2027-07-02T19:00:00-07:00"))).toBe(true);
  });

  it("knows when it ends and when the next one starts", () => {
    const on = goldenHour(Date.parse("2026-12-04T19:10:00-08:00"));
    expect(on).toEqual({
      on: true,
      endsAt: Date.parse("2026-12-04T21:00:00-08:00"),
      nextAt: null,
    });
    // Sunday night: the next is Friday.
    const off = goldenHour(Date.parse("2026-12-06T22:00:00-08:00"));
    expect(off.nextAt).toBe(Date.parse("2026-12-11T18:00:00-08:00"));
    expect(GOLDEN_HOUR.end - GOLDEN_HOUR.start).toBe(3);
  });

  it("counts down in hours and minutes, rounded up", () => {
    expect(goldenClock(110 * 60_000)).toBe("1:50");
    expect(goldenClock(59_000)).toBe("0:01");
    expect(goldenClock(3 * 3_600_000)).toBe("3:00");
  });
});
