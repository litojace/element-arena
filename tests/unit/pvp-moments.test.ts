/** The moment finders behind the moment Reels (scripts/pvp-video/moments/),
 * on rounds made here, and one real round each Reel tells. */
import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../packages/shared/src";
import { REELS } from "../../scripts/instagram/moment-reels/reels";
import { eachRound } from "../../scripts/pvp-video/cast-moments";
import {
  bothShoot,
  closeCall,
  leadChanges,
} from "../../scripts/pvp-video/moments/close-call";
import { holds } from "../../scripts/pvp-video/moments/portrait";
import {
  clutterAt,
  pullsOf,
  pulledBack,
} from "../../scripts/pvp-video/moments/pulled-back";
import { swapOntoSeed } from "../../scripts/pvp-video/moments/swap-onto-seed";
import {
  ultsApart,
  type Round,
  type Tick,
} from "../../scripts/pvp-video/moments/tape";

/** Two standing `gap` apart; `gaps` says from which tick another holds. */
function pulled(
  gaps: Record<number, number>,
  hits: number[],
  ability = "magnet-lash",
): Round {
  let gap = 0;
  const ticks: Tick[] = Array.from({ length: 200 }, (_, t) => {
    gap = gaps[t] ?? gap;
    const events = hits.includes(t)
      ? [
          {
            id: t + 1,
            kind: "hit",
            source: "p1",
            target: "me",
            abilityId: ability,
            value: 10,
          } as unknown as GameEvent,
        ]
      : [];
    return {
      at: [
        { x: 0, y: 0 },
        { x: gap, y: 0 },
      ],
      hp: [100, 100],
      events,
      shots: [],
      seeds: [],
      time: t / 30,
    };
  });
  return {
    round: 1,
    startTick: 0,
    ids: ["p1", "me"],
    picks: ["coilemur", "pyranda"],
    full: [100, 100],
    winner: 1,
    ticks,
  };
}

describe("a pull", () => {
  it("counts when the lash lands and carries the runner", () => {
    const round = pulled({ 0: 260, 21: 90, 60: 330, 101: 80 }, [20, 100]);
    expect(pullsOf(round).map((p) => [p.tick, p.away, p.carried])).toEqual([
      [20, 260, 170],
      [100, 330, 250],
    ]);
  });
  it("does not when the runner stays where it was, or the wire only ticks", () => {
    expect(pullsOf(pulled({ 0: 260 }, [20]))).toEqual([]);
    expect(pullsOf(pulled({ 0: 260, 21: 90 }, [20], "live-wire"))).toEqual([]);
  });
});

it("a pull under an ultimate is cluttered, and one alone is not", () => {
  const round = pulled({ 0: 260, 21: 90 }, [20]);
  expect(clutterAt(round, 20)).toBe(0);
  const ult = { id: 900, kind: "cast", abilityId: "electromagnet" };
  round.ticks[30].events.push(ult as unknown as GameEvent);
  expect(clutterAt(round, 20)).toBe(3);
  expect(clutterAt(round, 90)).toBe(0);
});

it("two ultimates are as far apart as their casts, whoever casts them", () => {
  const round = pulled({ 0: 260 }, []);
  const cast = (tick: number, abilityId: string) =>
    round.ticks[tick].events.push({
      id: 900 + tick,
      kind: "cast",
      abilityId,
    } as unknown as GameEvent);
  cast(30, "electromagnet");
  cast(40, "magnet-lash");
  expect(ultsApart(round, 0, 199)).toBe(null);
  cast(60, "chestnut-storm");
  cast(150, "electromagnet");
  expect(ultsApart(round, 0, 199)).toBe(1);
  expect(ultsApart(round, 50, 199)).toBe(3);
});

it("the lead changes only when the other is clearly ahead", () => {
  const round = pulled({ 0: 260 }, []);
  round.ticks.forEach((tick, t) => {
    tick.hp = t < 50 ? [90, 50] : t < 100 ? [50, 53] : [20, 50];
  });
  expect(leadChanges(round, 0, 90)).toBe(0);
  expect(leadChanges(round, 0, 199)).toBe(1);
});

it("a close call stops with a shot of each in the air", () => {
  const round = pulled({ 0: 260 }, []);
  round.ticks[185].shots = ["p1", "p1"];
  round.ticks[190].shots = ["p1", "me"];
  expect(bothShoot(round, 199)).toBe(190);
  expect(bothShoot(round, 180)).toBe(null);
});

it("an upright picture of two side by side is as wide as they are apart", () => {
  const wide = (gap: number) =>
    holds([
      { x: 0, y: 0 },
      { x: gap, y: 0 },
    ]).wide;
  expect(wide(400) - wide(300)).toBe(100);
  expect(
    holds([
      { x: 10, y: 5 },
      { x: 30, y: 5 },
    ]).x,
  ).toBe(20);
});

const FINDERS = { sloth: swapOntoSeed, goodbye: pulledBack, ref: closeCall };
describe.each(Object.keys(FINDERS) as (keyof typeof FINDERS)[])(
  "the round of %s",
  (name) => {
    it("is still the one its finder found", () => {
      const { of, round } = REELS[name].take;
      const rounds: Round[] = [];
      eachRound(of, (r) => rounds.push(r));
      const found = rounds.find((r) => r.round === round);
      expect(found && FINDERS[name].find(found)).toBeTruthy();
    });
  },
);
