// What the account got from a finished fight (results/end/earned.ts), from
// the journey's rows as the server saves them.
import { afterEach, describe, expect, it } from "vitest";
import { xpAward } from "../../apps/client/src/results/end/xp-award";
import { FEATURE_UNLOCKS } from "../../apps/client/src/feature-unlocks";
import { setLocale, t } from "../../apps/client/src/i18n";
import { LOCALES } from "../../apps/client/src/i18n/all";
import { earned } from "../../apps/client/src/results/end/earned";
import { levelUpGains } from "../../apps/client/src/results/end/moments";
import { levelThreshold } from "../../packages/shared/src/journey";

const AT = "2026-11-26T01:00:00Z";
const row = (ref: string, source: string, amount: number, at = AT) => ({
  ref,
  source,
  amount,
  at,
});
const journey = (xp: number, recent: ReturnType<typeof row>[]) =>
  ({
    xp,
    recent,
    season: { id: "2026-11", xp, week: "2026-W48", goals: {}, completed: [] },
    unlocked: [],
  }) as any;
const got = (xp: number, recent: ReturnType<typeof row>[]) =>
  earned({
    journey: journey(xp, recent),
    ref: "match:m",
    saving: "saved",
    eligible: true,
  });
const xpOf = (e: ReturnType<typeof earned>) =>
  e.rewards.find((r) => r.id === "xp")?.gain;

afterEach(() => setLocale("en"));

describe("the XP a fight brought", () => {
  it("a first win has its own part, and the Spark doubles both", () => {
    const e = got(200, [
      row("match:m", "match", 25),
      row("match:m", "first-win", 75),
      row("match:match:m", "spark", 25),
      row("first-win:match:m", "spark", 75),
    ]);
    expect(xpOf(e)).toBe("+200 XP");
    expect(e.moments[0].title).toBe("Level 2!");
    expect(e.lines.join("|")).toContain("Match 25 · First Win 75 · Spark 100");
  });
  it("won in under 20 seconds: the first win alone", () => {
    const e = got(200, [
      row("match:m", "first-win", 100),
      row("first-win:match:m", "spark", 100),
    ]);
    expect(xpOf(e)).toBe("+200 XP");
    expect(e.lines.join("|")).toContain("First Win 100 · Spark 100");
    expect(e.lines.join("|")).not.toContain("Match");
  });
  it("counts the missions it completed, never what came after it", () => {
    const e = got(225, [
      row("match:m", "match", 75),
      row("2026-11-26:0", "mission", 50),
      row("raid:later", "raid", 100, "2026-11-26T02:00:00Z"),
    ]);
    expect(xpOf(e)).toBe("+125 XP");
    expect(e.lines.join("|")).toContain("Match 75 · Missions 50");
  });
  it("is nothing until the server has saved it", () => {
    const e = got(10, []);
    expect(e.rewards).toEqual([]);
    expect(e.status?.text).toBe(t("results.pending.updating"));
    expect(xpAward(undefined, "match:m")).toBeNull();
    expect(xpAward(journey(10, []), undefined)).toBeNull();
  });
});

describe("a level-up", () => {
  const upTo = (level: number) =>
    levelUpGains(
      xpAward(
        journey(levelThreshold(level) + 10, [row("match:m", "match", 75)]),
        "match:m",
      )!,
    );
  it("brings its coins and the milestone's prize", () => {
    expect(upTo(55)).toEqual(["[coins]+100 coins[/coins]", "Prism frame"]);
  });
  it("counts a milestone's coins once, with the level's", () => {
    expect(upTo(70)).toEqual(["[coins]+1600 coins[/coins]"]);
  });
  // Until 22 Dec 2026 what a level opened was named in English everywhere.
  it("names what it opened in the player's language", () => {
    const award = {
      ...xpAward(journey(260, [row("match:m", "match", 75)]), "match:m")!,
      before: 1,
      after: Math.max(...FEATURE_UNLOCKS.map((u) => u.level)),
    };
    for (const locale of LOCALES) {
      setLocale(locale);
      const words = levelUpGains(award).join(" ");
      for (const { id } of FEATURE_UNLOCKS)
        expect(words, `${locale} ${id}`).toContain(
          t(`lobby.unlock.${id}.name` as Parameters<typeof t>[0]),
        );
    }
  });
});
