import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MASTERY_TIERS,
  type Progress,
} from "../../packages/shared/src/accounts";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import {
  masteryEntries,
  masteryEntry,
  masteryGoals,
  masteryTally,
} from "../../apps/client/src/screens/mastery/mastery-model";

const progress = (fighters: Progress["fighters"]) =>
  ({ matches: 0, wins: 0, achievements: [], fighters }) as unknown as Progress;

describe("a fighter's mastery", () => {
  it("counts the matches that count, not every match played", () => {
    // 71 played, 49 of them counted: Gold, not Crystal.
    const e = masteryEntry(
      "voltkit",
      progress({ voltkit: { matches: 71, wins: 40, mastery: 49 } }),
    );
    expect(e).toMatchObject({ matches: 71, wins: 40, counted: 49, left: 11 });
    expect([e.tier?.name, e.next?.name]).toEqual(["Gold", "Crystal"]);
  });

  it("changes tier on the match that reaches it", () => {
    for (const [i, tier] of MASTERY_TIERS.entries()) {
      const at = (matches: number) =>
        masteryEntry("lumoth", progress({ lumoth: { matches, wins: 0 } }));
      expect(at(tier.matches - 1).tier).toBe(MASTERY_TIERS[i - 1] ?? null);
      expect(at(tier.matches - 1).left).toBe(1);
      expect(at(tier.matches).tier).toBe(tier);
      expect(at(tier.matches).next).toBe(MASTERY_TIERS[i + 1] ?? null);
    }
  });

  it("lists every fighter, played or not, with or without records", () => {
    for (const p of [null, progress({})]) {
      const all = masteryEntries(p);
      expect(all.map((e) => e.id)).toEqual(FIGHTER_IDS);
      expect(all.every((e) => !e.tier && e.left === 5)).toBe(true);
    }
  });
});

describe("the whole and the next goals", () => {
  const entries = masteryEntries(
    progress({
      voltkit: { matches: 60, wins: 1 },
      cindrake: { matches: 28, wins: 1 },
      lumoth: { matches: 14, wins: 1 },
      terradon: { matches: 3, wins: 1 },
      pyranda: { matches: 17, wins: 1 },
    }),
  );

  it("counts each fighter once, on the highest tier it reached", () => {
    expect(masteryTally(entries).map((t) => [t.tier.name, t.fighters])).toEqual(
      [
        ["Bronze", 1],
        ["Silver", 2],
        ["Gold", 0],
        ["Crystal", 1],
      ],
    );
  });

  it("puts the fewest matches left first, then the most played", () => {
    expect(masteryGoals(entries, "voltkit").map((e) => e.id)).toEqual([
      "lumoth",
      "cindrake",
      "terradon",
    ]);
  });

  it("starts a new player with the fighter in their Lobby", () => {
    const fresh = masteryEntries(null);
    expect(masteryGoals(fresh, "tidefin").map((e) => e.id)).toEqual([
      "tidefin",
    ]);
  });

  it("has no goal left when every fighter is at the top", () => {
    const done = masteryEntries(
      progress(
        Object.fromEntries(
          FIGHTER_IDS.map((id) => [id, { matches: 60, wins: 0 }]),
        ),
      ),
    );
    expect(masteryGoals(done, "voltkit")).toEqual([]);
  });
});

it("colors each tier as the ring in a match does", () => {
  const css = readFileSync("apps/client/src/themes/poster/tokens.css", "utf8");
  for (const tier of MASTERY_TIERS)
    expect(css).toContain(
      `--mastery-${tier.name.toLowerCase()}: ${tier.color};`,
    );
});
