import { describe, expect, it } from "vitest";
import { CHARACTERS, ULT_SLOT } from "@arena/shared";
import { playImpact } from "../../apps/client/src/skill-effects";
import { LEAF, broadLeaf } from "../../apps/client/src/ultimate-fx/broad-leaf";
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
});
