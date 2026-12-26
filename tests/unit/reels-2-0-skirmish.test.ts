/** How a filmed fighter fights on without twitching (skirmish.ts). */
import { describe, expect, it } from "vitest";
import {
  Skirmisher,
  type At,
  type Ready,
} from "../../scripts/instagram/reels-2-0/skirmish";

import { behindBoss } from "../../scripts/instagram/reels-2-0/standing";

const FOE = { x: 800, y: 450 };
const START = { x: 500, y: 450 };
const GROUND = { at: START, roam: 90, reach: 700 };
/** Dice that go round. */
const dice = () => {
  let i = 0;
  return () => [0.13, 0.71, 0.42, 0.9, 0.28, 0.57][i++ % 6];
};

/** Plays it for `ticks`, walking eight world units a tick at full pace. */
function fight(
  ticks: number,
  ready: Ready = "free",
  others: At[] = [],
  reach = GROUND.reach,
) {
  const one = new Skirmisher(dice());
  const me = { ...START };
  return Array.from({ length: ticks }, (_, tick) => {
    const steps = one.move(me, FOE, { ...GROUND, reach }, others, tick, ready);
    me.x += steps.dx * 8;
    me.y += steps.dy * 8;
    return { ...steps, ...me };
  });
}

describe("a skirmisher", () => {
  const pace = ({ dx, dy }: { dx: number; dy: number }) => Math.hypot(dx, dy);

  it("fires as it steps and as it runs, its foe in reach", () => {
    const seen = fight(300).filter(({ fires }) => fires);
    expect(seen.some((s) => pace(s) > 0 && pace(s) < 0.99)).toBe(true);
    expect(seen.some((s) => pace(s) > 0.99)).toBe(true);
  });

  it("looks where it runs, and holds its fire, once its foe is out of reach", () => {
    const seen = fight(300, "free", [], 150);
    expect(seen.some((s) => pace(s) > 0.99)).toBe(true);
    expect(seen.filter((s) => s.fires)).toEqual([]);
    for (const s of seen.filter((s) => pace(s) > 0.99))
      expect(Math.cos(s.aim - Math.atan2(s.dy, s.dx))).toBeCloseTo(1);
  });

  it("faces its foe with every blow", () => {
    for (const { fires, aim } of fight(300))
      if (fires) expect(Math.abs(Math.cos(aim))).toBeGreaterThan(Math.SQRT1_2);
  });

  it("stays about its ground", () => {
    for (const { x, y } of fight(600))
      expect(Math.hypot(x - START.x, y - START.y)).toBeLessThan(230);
  });

  describe("with a hammer", () => {
    /** On open floor: the court's middle has a pillar. */
    const RAM = { x: 300, y: 450 };
    const REACH = 133;
    /** Dice that do not go round: a pick rolls 50 times, so dice() would
     * offer it the same few spots for ever. */
    const fairDice = (state: number) => () =>
      (state = (state * 16807) % 2147483647) / 2147483647;
    /** Where it walks in thirty seconds on its ground `at`, from `start`. */
    function hammers(at: At, roam: number, start = at, seed = 7) {
      const one = new Skirmisher(fairDice(seed));
      const me = { ...start };
      return Array.from({ length: 900 }, (_, tick) => {
        const ground = { at, roam, reach: REACH };
        const { dx, dy } = one.move(me, RAM, ground, [], tick, "free");
        me.x += dx * 8;
        me.y += dy * 8;
        return { ...me };
      });
    }

    it("comes home once it is off its ground, its foe out of reach", () => {
      // Its ground is so small and near that no spot there is worth a run.
      const end = hammers({ x: 300, y: 570 }, 10, { x: 375, y: 625 }).at(-1)!;
      expect(Math.hypot(end.x - RAM.x, end.y - RAM.y)).toBeLessThan(REACH);
    });

    it("strolls round its foe", () => {
      const xs = hammers({ x: 300, y: 570 }, 60).map(({ x }) => x);
      expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(45);
    });

    it("never stays behind its foe, where we could not see it", () => {
      // Its ground is beside the ram and reaches behind it: a run may cut the
      // corner, no longer than the film allows (cast.ts, BEHIND).
      for (const seed of [1, 2, 3, 4, 5]) {
        let now = 0,
          longest = 0;
        for (const at of hammers({ x: 390, y: 400 }, 60, undefined, seed)) {
          now = behindBoss(at, [RAM]) ? now + 1 : 0;
          longest = Math.max(longest, now);
        }
        expect(longest / 30, `seed ${seed}`).toBeLessThanOrEqual(0.5);
      }
    });
  });

  it("holds its feet and its fire for a cast", () => {
    for (const { dx, dy, fires } of fight(30, "holds"))
      expect([dx, dy, fires]).toEqual([0, 0, false]);
  });

  it("starts no run shortly before its next act", () => {
    const paces = fight(200, "steady").map((s) => Math.hypot(s.dx, s.dy));
    expect(Math.max(...paces)).toBeLessThan(0.99);
  });

  it("does not step onto a friend", () => {
    const friend = { x: 590, y: 450 };
    const near = fight(300, "steady", [friend]).map((s) =>
      Math.hypot(s.x - friend.x, s.y - friend.y),
    );
    expect(Math.min(...near)).toBeGreaterThan(70);
  });
});
