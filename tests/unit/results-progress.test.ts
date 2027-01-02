// The numbers behind each reward of a finished match (results/end/
// progress.ts) and its medals (moments.ts).
import { describe, expect, it } from "vitest";
import {
  coinsProgress,
  masteryProgress,
  rankProgress,
  seasonProgress,
  xpProgress,
  xpSources,
} from "../../apps/client/src/results/end/progress";
import { earned } from "../../apps/client/src/results/end/earned";
import { momentsOf } from "../../apps/client/src/results/end/moments";
import { xpAward } from "../../apps/client/src/results/end/xp-award";
import { rankColor, type Rating } from "../../packages/shared/src/accounts";
import {
  MAX_PLAYER_LEVEL,
  levelThreshold,
} from "../../packages/shared/src/journey";
import { paidJourney } from "../helpers/finished-rooms";

const MATCH = "match:m1";
const journey = paidJourney(MATCH) as any;
const award = xpAward(journey, MATCH)!;
const flare = (more: Partial<Rating>): Rating => ({
  rating: 1112,
  before: 1106,
  matches: 21,
  rank: "Flare III",
  previousRank: "Flare III",
  next: { name: "Flare II", at: 1140 },
  ...more,
});

describe("XP", () => {
  it("runs from before to after, and begins again on a new level", () => {
    const xp = xpProgress(award);
    expect(xp).toMatchObject({
      name: "Lv 3",
      count: "35 / 150 XP",
      gain: "+250 XP",
      meter: { wraps: true },
    });
    expect(xp.meter!.from).toBeCloseTo(10 / 100, 2);
    expect(xp.meter!.to).toBeCloseTo(35 / 150, 2);
    const same = xpProgress(
      xpAward(paidJourney(MATCH, levelThreshold(20) + 260), MATCH)!,
    ).meter!;
    expect(same.wraps).toBe(false);
    expect(same.from).toBeLessThan(same.to);
  });
  it("Details say how far into the level, or that it is the last", () => {
    const lines = (xp?: number) =>
      earned({ journey: paidJourney(MATCH, xp), ref: MATCH } as never).lines;
    expect(lines()).toContain("Lv 3 · 35 / 150 XP");
    const top = levelThreshold(MAX_PLAYER_LEVEL) + 500;
    expect(lines(top)).toContain(`Lv ${MAX_PLAYER_LEVEL} · Max level`);
  });
  it("says where it came from only when it came from several places", () => {
    expect(xpSources(award)).toBe("Match 75 · Missions 50 · Spark 125");
    const plain = {
      ...journey,
      recent: [{ ...journey.recent[0], amount: 25 }],
    };
    expect(xpSources(xpAward(plain, MATCH)!)).toBe("");
  });
});

describe("rank", () => {
  it("shows the place between this rank and the next", () => {
    const up = rankProgress(flare({}))!;
    expect(up).toMatchObject({
      gain: "+6",
      name: "Flare III",
      count: "1,112",
      color: rankColor("Flare III"),
      falls: false,
      note: "Flare II at 1,140",
    });
    expect(up.meter!.from).toBeCloseTo(1 / 35, 2);
    expect(up.meter!.to).toBeCloseTo(7 / 35, 2);
    expect(rankProgress(flare({ before: 1120 }))).toMatchObject({
      gain: "−8",
      falls: true,
    });
  });
  it("starts a new rank's bar again, and stands still on a lost one", () => {
    const up = rankProgress(
      flare({ rating: 1142, before: 1138, rank: "Flare II" }),
    )!;
    expect(up.meter!.from).toBe(0);
    const down = rankProgress(
      flare({ rating: 1138, before: 1142, previousRank: "Flare II" }),
    )!;
    expect(down.meter!.from).toBe(down.meter!.to);
  });
  it("placement, the shield, the top, and a match that isn't rated", () => {
    const placing = rankProgress(
      flare({ rank: "Unranked", placementLeft: 2 }),
    )!;
    expect(placing.label).toBe("Rank");
    expect(placing.note).toBe("2 more matches to your first rank");
    expect(placing.name).toBeUndefined();
    expect(placing.color).toBeUndefined();
    expect(rankProgress(flare({ shielded: true }))!.note).toBe(
      "Your shield held",
    );
    const top = rankProgress(
      flare({ rating: 1760, before: 1750, rank: "Legend I", next: null }),
    )!;
    expect(top.note).toBe("The highest rank");
    expect(top.meter!.to).toBe(1);
    expect(rankProgress(flare({ before: undefined }))).toBeNull();
  });
});

it("season: the tier, and what is left to the next", () => {
  const season = seasonProgress(journey, award);
  // 650 before, 900 after: tier 0 to tier 1.
  expect(season).toMatchObject({
    name: "Tier 1/30",
    note: "100/800 to tier 2",
    meter: { from: 650 / 800, to: 100 / 800, wraps: true },
  });
  const done = {
    ...journey,
    season: { ...journey.season, xp: 30 * 800 + 50 },
  };
  expect(seasonProgress(done, award).note).toBe("Every tier cleared!");
});

describe("mastery", () => {
  const mastery = (matches: number, counted = true) =>
    masteryProgress({ fighter: "Voltkit", matches, counted });
  it("counts toward the next tier and says what it pays", () => {
    expect(mastery(2)).toMatchObject({
      name: "Voltkit",
      count: "2 of 5",
      gain: "+1",
      note: "Bronze at 5: 50 coins",
      meter: { from: 1 / 5, to: 2 / 5 },
    });
    expect(mastery(5).note).toBe("Bronze reward: 50 coins");
    expect(mastery(6).note).toBe("Silver at 15: 100 coins");
    expect(mastery(80).note).toBe("The top tier");
  });
  it("an Easy bot match doesn't count, and says so in plain text", () => {
    const easy = mastery(5, false);
    expect(easy.gain).toBeUndefined();
    expect(easy.note).toBe(
      "Easy bots don't count for mastery: try Normal or Hard",
    );
    expect(easy.meter!.from).toBe(easy.meter!.to);
  });
});

it("coins, with their thousands marked", () => {
  expect(coinsProgress(1250).gain).toBe("+1,250");
});

describe("medals", () => {
  const rank = (more: Partial<Rating>) => momentsOf({ rating: flare(more) });
  it("an ordinary match has none", () => {
    expect(rank({})).toEqual([]);
    expect(momentsOf({})).toEqual([]);
    expect(
      momentsOf({ mastery: { fighter: "Voltkit", matches: 6, counted: true } }),
    ).toEqual([]);
  });
  it("a step up, a new tier with its coins, the first rank, the shield", () => {
    expect(rank({ rating: 1142, rank: "Flare II" })).toMatchObject([
      { title: "Flare II!", mark: { rank: "Flare II" } },
    ]);
    expect(rank({ previousRank: "Spark I" })).toMatchObject([
      { title: "Flare III!", note: "[coins]+150 coins[/coins]", inCoins: true },
    ]);
    expect(rank({ previousRank: "Unranked", placementLeft: 0 })).toMatchObject([
      { note: "Ranked!" },
    ]);
    expect(rank({ shielded: true })).toMatchObject([
      { title: "Your shield held", mark: { icon: "shield" } },
    ]);
    // Still placing: no rank to celebrate yet; a lost rank is no medal.
    expect(rank({ rank: "Unranked", placementLeft: 2 })).toEqual([]);
    expect(rank({ previousRank: "Tempest III" })).toEqual([]);
  });
  it("the biggest comes first, whatever order they arrive in", () => {
    const all = momentsOf({
      journey,
      award,
      rating: flare({ previousRank: "Spark I" }),
      mastery: { fighter: "Voltkit", matches: 5, counted: true },
      achievements: ["First blood"],
    });
    expect(all.map((m) => m.id.split(":")[0])).toEqual([
      "rank",
      "level",
      "mastery",
      "season",
      "achievement",
    ]);
    expect(all[1]).toMatchObject({ title: "Level 3!", mark: { text: "3" } });
  });
  it("a coin amount wears the coins' gold, words don't", () => {
    const level = (before: number, after: number) =>
      momentsOf({ award: { ...award, before, after } })[0];
    // Level 16 brings coins alone; level 3 opens something.
    expect(level(15, 16)).toMatchObject({ inCoins: true });
    expect(level(1, 3)).toMatchObject({ inCoins: false });
  });
});
