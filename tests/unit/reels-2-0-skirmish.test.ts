/** How a filmed fighter fights on without twitching (skirmish.ts). */
import { describe, expect, it } from "vitest";
import {
  Skirmisher,
  type At,
  type Ready,
} from "../../scripts/instagram/reels-2-0/skirmish";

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
