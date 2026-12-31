import { describe, expect, it } from "vitest";
import { CHARACTERS, ULT_SLOT } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import { playImpact } from "../../apps/client/src/skill-effects";
import { LEAF, broadLeaf } from "../../apps/client/src/ultimate-fx/broad-leaf";
import { fallenBy } from "../../apps/client/src/ultimate-fx/leaf-fall";
import { drawLeafStorm } from "../../apps/client/src/ultimate-fx/leaf-storm";
import { fakeScene } from "./ultimate-scene";

type Outline = { x: number; y: number }[];
const ability = CHARACTERS.pangrove.skills[ULT_SLOT];
const middle = (o: Outline) => ({
  x: o.reduce((sum, p) => sum + p.x, 0) / o.length,
  y: o.reduce((sum, p) => sum + p.y, 0) / o.length,
});
const long = (o: Outline) =>
  Math.hypot(
    Math.max(...o.map((p) => p.x)) - Math.min(...o.map((p) => p.x)),
    Math.max(...o.map((p) => p.y)) - Math.min(...o.map((p) => p.y)),
  );

describe("Leaf Storm", () => {
  it("bursts into its blades' own leaves, each from its place", () => {
    const made = fakeScene({ moments: [0] }),
      blades = [0, 2, 4].map((angle) => ({ x: 500, y: 400, angle }));
    drawLeafStorm(made.scene, "me", 500, 400, blades, ability, 0, false);
    const locked = made.outlines.filter((o) => long(o) > 30).map(middle);
    expect(locked.length).toBeGreaterThan(20);
    made.outlines.length = 0;
    playImpact(made.scene, ability, 500, 400, 0x7fd36b, false);
    const flown = made.outlines.map(middle);
    for (const at of locked)
      expect(
        Math.min(...flown.map((p) => Math.hypot(p.x - at.x, p.y - at.y))),
        `the leaf at ${Math.round(at.x)}, ${Math.round(at.y)}`,
      ).toBeLessThan(4);
  });

  /** Every leaf out at the burst's edge, `t` seconds after it. */
  const leavesAt = (t: number, reduced = false) => {
    const made = fakeScene({ moments: [t / (reduced ? 0.6 : 1.5)] });
    Object.assign(fxFor(made.scene), { reduced });
    playImpact(made.scene, ability, 500, 400, 0x7fd36b, reduced);
    return made.outlines
      .filter((o) => {
        const { x, y } = middle(o);
        return long(o) < 60 && Math.hypot(x - 500, y - 400) > 230;
      })
      .map((o) => ({
        long: long(o),
        high: Math.max(...o.map((p) => p.y)) - Math.min(...o.map((p) => p.y)),
      }));
  };
  const most = (all: { high: number }[]) => Math.max(...all.map((o) => o.high));

  it("lays its leaves flat, whole, before they fade", () => {
    const stood = leavesAt(0.55),
      lie = leavesAt(1.25);
    expect(most(stood)).toBeGreaterThan(30);
    expect(lie.length).toBe(stood.length);
    // They used to stand there still, and shrink to nothing.
    expect(most(lie)).toBeLessThan(27);
    expect(Math.min(...lie.map((o) => o.long))).toBeGreaterThan(22);
  });

  it("tips them over one after another", () => {
    const down = (t: number) =>
      Array.from({ length: 45 }, (_, n) => fallenBy(n, t));
    expect(Math.max(...down(0.55))).toBe(0);
    const midway = down(0.85);
    expect(midway.filter((k) => k < 0.2).length).toBeGreaterThan(5);
    expect(midway.filter((k) => k > 0.6).length).toBeGreaterThan(5);
    expect(Math.min(...down(1.2))).toBe(1);
  });

  it("leaves them as they stand with Reduce motion", () => {
    expect(most(leavesAt(0.55, true))).toBeGreaterThan(30);
  });

  it("keeps a leaf's lit half and its shaded half as it dries", () => {
    for (const age of [0, 0.5, 1]) {
      const { graphics, paints } = fakeScene();
      broadLeaf(
        graphics(),
        0,
        0,
        { x: 40, y: 0 },
        { x: 0, y: 12 },
        { light: 0.75, age },
        1,
      );
      const halves = new Set(paints.filter((c) => c !== LEAF.ink));
      expect(halves.size, `at ${age}`).toBeGreaterThan(2);
    }
  });

  it.each([
    ["full motion", false],
    ["Reduce motion", true],
  ])("shows how far it will burst before it does, with %s", (_n, reduced) => {
    const { scene, rings } = fakeScene(),
      burst = (ability.explosion ?? 0) * 2,
      blades = [0, 2, 4].map((angle) => ({ x: 500, y: 400, angle }));
    Object.assign(fxFor(scene), { reduced });
    /** How strong that ring is, `left` seconds before the burst. */
    const told = (left: number) => {
      rings.length = 0;
      drawLeafStorm(scene, "me", 500, 400, blades, ability, left, reduced);
      const there = rings.filter((r) => r.wide === burst);
      return Math.max(0, ...there.map((r) => r.alpha));
    };
    expect(burst).toBeGreaterThan(0);
    expect(told(0.6)).toBe(0);
    expect(told(0.45)).toBeGreaterThan(0);
    expect(told(0.45)).toBeLessThan(0.3);
    expect(told(0.25)).toBeGreaterThan(0.6);
  });
});
