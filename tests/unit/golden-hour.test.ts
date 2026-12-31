import { describe, expect, it } from "vitest";
import {
  GOLDEN_HOUR,
  goldenHour,
  goldenHourOn,
} from "../../packages/shared/src/golden-hour";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { WEEKEND_CUP } from "../../packages/shared/src/weekend-cup";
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

  // The database pays by the same rules (tests/integration/mythic-shards,
  // weekend-cup): so the window may name no number of its own.
  it("takes every number of its window from the shared rules", () => {
    const at = (level: number) =>
      goldenPreview(Date.parse("2026-12-04T19:10:00-08:00"), {
        level,
        timeZone: "America/Los_Angeles",
        locale: "en",
        play: () => {},
        cup: () => {},
      })!;
    const numbers = (text: string) => (text.match(/\d+/g) ?? []).map(Number);
    const own = at(WEEKEND_CUP.level);
    expect(numbers(own.kicker)).toEqual([
      GOLDEN_HOUR.start - 12,
      GOLDEN_HOUR.end - 12,
    ]);
    const facts = own.facts.filter((f) => f.text);
    expect(facts.map((f) => numbers(f.text))).toEqual([
      [GOLDEN_HOUR.coins, GOLDEN_HOUR.shards, GOLDEN_HOUR.shardsPerDay],
      [],
      [WEEKEND_CUP.win, WEEKEND_CUP.loss],
    ]);
    expect(own.second).toBeDefined();
    expect(at(WEEKEND_CUP.level - 1).second).toBeUndefined();
    // No translation types one in (T6 is Friday in Vietnamese, 1日 a day in Japanese). Its days and "PM" are words: they hold
    // while the rules say Friday to Sunday, in the evening.
    for (const [lang, words] of Object.entries(MESSAGES))
      for (const [key, line] of Object.entries(words))
        if (key.startsWith("hub.golden."))
          expect(
            line.replace(/\{\w+\}|T6|1日/g, ""),
            `${lang} ${key}`,
          ).not.toMatch(/\d/);
    expect(GOLDEN_HOUR.days).toEqual([5, 6, 0]);
    expect(GOLDEN_HOUR.start).toBeGreaterThan(12);
  });

  it("counts down in hours and minutes, rounded up", () => {
    expect(goldenClock(110 * 60_000)).toBe("1:50");
    expect(goldenClock(59_000)).toBe("0:01");
    expect(goldenClock(3 * 3_600_000)).toBe("3:00");
  });
});
