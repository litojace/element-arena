import { describe, expect, it } from "vitest";
import type { Pt } from "../../apps/client/src/champion-redesign/kit";
import {
  armhole,
  type Sides,
} from "../../apps/client/src/skins/tailored/armhole";
import { fabric } from "../../apps/client/src/skins/tailored/fabric";

const SILK = fabric("silk", "#2f6fb8"),
  INK = "#583610";
/** A sleeve down the viewer's right side, from the shoulder to the hem. */
const RIGHT: Sides = {
  upper: [
    [118, 114],
    [128, 119],
    [137, 127],
    [143, 138],
    [144, 146],
  ],
  lower: [
    [108, 128],
    [115, 132],
    [122, 138],
    [125, 143],
    [124, 150],
  ],
};
/** The chest reaches this far from its middle; the armpits are past it. */
const CHEST = 16;
const mirror = (side: readonly Pt[]) => side.map(([x, y]): Pt => [200 - x, y]);
const LEFT: Sides = { upper: mirror(RIGHT.upper), lower: mirror(RIGHT.lower) };
const out = ([x]: Pt) => Math.abs(x - 100);

describe("a tailored sleeve is one garment with its bodice", () => {
  it.each([
    ["right", RIGHT],
    ["left", LEFT],
  ])("at the body's %s side no ink crosses the chest", (_, sides) => {
    const { inked, seam } = armhole(sides, "beside", SILK, INK);
    // The outer line comes from the neck, over the shoulder.
    expect(out(inked.upper[0])).toBeLessThan(14);
    expect(inked.upper[0][1]).toBeLessThan(114);
    // The inner one starts at the armpit, though the cloth begins on the chest.
    expect(out(sides.lower[0])).toBeLessThan(CHEST);
    expect(out(inked.lower[0])).toBeGreaterThan(CHEST);
    // What joins them is a seam, in the cloth's own shade.
    expect(seam).toContain(SILK.deep);
    expect(seam).not.toContain(INK);
  });

  it.each(["across", "raised"] as const)(
    "%s the body both lines start down the sleeve, not round its root",
    (sewn) => {
      const { inked, seam, creases } = armhole(RIGHT, sewn, SILK, INK);
      expect(inked.upper[0][0]).toBeGreaterThan(RIGHT.upper[1][0]);
      expect(inked.lower[0][0]).toBeGreaterThan(RIGHT.lower[1][0]);
      expect(seam).toBe("");
      expect(creases.match(/<path/g)).toHaveLength(2);
    },
  );

  it("keeps each line whole down to the hem", () => {
    for (const sewn of ["beside", "across", "raised", "behind"] as const) {
      const { inked } = armhole(RIGHT, sewn, SILK, INK);
      expect(inked.upper.at(-1)).toEqual(RIGHT.upper.at(-1));
      expect(inked.lower.at(-1)).toEqual(RIGHT.lower.at(-1));
    }
  });
});
