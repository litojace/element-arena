import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  LADDERS,
  standingOn,
} from "../../packages/shared/src/rankings/ladders";
import { KINDNESS_RANKS } from "../../packages/shared/src/rankings/kindness";
import { tierRank } from "../../packages/shared/src/cosmetic-tier";
import { titleTier } from "../../packages/shared/src/title-tier";

describe("the rankings' ladders", () => {
  for (const [id, ranks] of Object.entries(LADDERS))
    it(`${id}: climbs in goal and never falls in rarity`, () => {
      expect(ranks.length).toBeGreaterThanOrEqual(3);
      for (const [i, r] of ranks.entries()) {
        expect(r.at).toBeGreaterThan(ranks[i - 1]?.at ?? 0);
        if (i)
          expect(tierRank(r.tier)).toBeGreaterThanOrEqual(
            tierRank(ranks[i - 1].tier),
          );
        // A rank that gives a title wears that title's own tier.
        if (r.gives === "title") expect(titleTier(r.name), r.name).toBe(r.tier);
      }
    });

  it("knows the rank reached and the one after it", () => {
    const [first, second] = LADDERS.kindness;
    expect(standingOn("kindness", 0)).toEqual({ now: undefined, next: first });
    expect(standingOn("kindness", first.at)).toEqual({
      now: first,
      next: second,
    });
    const top = LADDERS.kindness.at(-1)!;
    expect(standingOn("kindness", top.at + 50)).toEqual({
      now: top,
      next: undefined,
    });
  });

  it("gives kindness titles at the database's numbers", () => {
    const sql = readFileSync(
      "supabase/migrations/20270102200000_rankings.sql",
      "utf8",
    );
    const [, pairs] = sql.match(/from \(values (.*)\) k\(people, title\)/)!;
    expect(
      [...pairs.matchAll(/\((\d+), '((?:[^']|'')+)'\)/g)].map((m) => ({
        at: Number(m[1]),
        name: m[2].replaceAll("''", "'"),
      })),
    ).toEqual(
      KINDNESS_RANKS.filter((r) => r.title).map(({ at, name }) => ({
        at,
        name,
      })),
    );
  });
});
