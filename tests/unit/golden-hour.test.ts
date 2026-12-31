import { describe, expect, it } from "vitest";
import {
  GOLDEN_HOUR,
  goldenHour,
  goldenHourOn,
} from "../../packages/shared/src/golden-hour";
import { goldenClock } from "../../apps/client/src/lobby/golden-clock";
import { goldenPreview } from "../../apps/client/src/lobby/golden-info";
import { goldenWords } from "../../apps/client/src/lobby/golden-tag";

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

  it("the Lobby's tag shows from three hours before to its end", () => {
    const at = (time: string) => goldenWords(Date.parse(time));
    expect(at("2026-12-04T14:59:00-08:00")).toBeUndefined();
    expect(at("2026-12-04T16:30:00-08:00")).toEqual({
      on: false,
      line: "in 1:30",
    });
    expect(at("2026-12-04T19:10:00-08:00")).toEqual({
      on: true,
      line: "2× · 1:50",
    });
    expect(at("2026-12-06T21:00:00-08:00")).toBeUndefined();
  });

  it("a tap tells what it pays, your own hours, and the Cup once it is yours", () => {
    const at = (time: string, level: number, timeZone: string) =>
      goldenPreview(Date.parse(time), {
        level,
        timeZone,
        locale: "en",
        play: () => {},
        cup: () => {},
      });
    const facts = (p: ReturnType<typeof at>) =>
      p!.facts.filter((f) => f.text).map((f) => f.text);
    const on = "2026-12-04T19:10:00-08:00";
    const home = at(on, 5, "America/Los_Angeles");
    expect(home!.kind).toBe("On now · 1:50 left");
    expect(facts(home)[0]).toContain("2× coins and 2× Void Shards");
    expect(facts(home)[0]).toContain(`${GOLDEN_HOUR.shardsPerDay} bonus`);
    // Below the Cup's level: neither its line nor its button; and no line
    // for a clock that already reads Pacific time.
    expect(facts(home)).toHaveLength(2);
    expect(home!.second).toBeUndefined();
    // Elsewhere, the whole evening from its start, also halfway through.
    const paris = at(on, 6, "Europe/Paris");
    expect(facts(paris)[2]).toMatch(/^Sat.* 3:00\s–\s6:00\sAM$/);
    expect(facts(paris)[3]).toContain("3 points");
    expect(paris!.second).toBeDefined();
    expect(at("2026-12-08T12:00:00-08:00", 6, "UTC")).toBeUndefined();
  });

  it("counts down in hours and minutes, rounded up", () => {
    expect(goldenClock(110 * 60_000)).toBe("1:50");
    expect(goldenClock(59_000)).toBe("0:01");
    expect(goldenClock(3 * 3_600_000)).toBe("3:00");
  });
});
