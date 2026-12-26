import { describe, expect, it } from "vitest";
import {
  bodyCover,
  coversOf,
  groupHidden,
  pack,
  petCover,
} from "../../apps/client/src/plaza/plaza-bulb-cover";
import type { FigureLook } from "../../apps/client/src/plaza/plaza-figure";
import {
  STAGE_BULBS,
  WALK_BULBS,
} from "../../apps/client/src/plaza/plaza-scene-layout";

/** A body standing at (x, y), `z` up in the air. */
const at = (x: number, y: number, z = 0) =>
  bodyCover(y, { x, feet: y - z, seen: 1 } as FigureLook);
const lit = ([x, y]: readonly [number, number]) => ({ x, y, r: 9 });

describe("who stands in front of a bulb of the stage or the runway", () => {
  // The lead, 26 Dec: at night the bulbs shone through fighters in front of
  // them (Shadopus's arms, Mossloth's paw).
  it.each([
    ["the stage's front", STAGE_BULBS[2]],
    ["the runway's side", WALK_BULBS[4]],
  ])("covers it from in front, on %s, not from behind", (_where, bulb) => {
    const [x, y] = bulb,
      front = at(x, y + 12);
    expect(coversOf(lit(bulb), [front, at(x, y - 12)])).toEqual([front]);
  });

  it("leaves a bulb beside them, or below their feet, alone", () => {
    const [x, y] = STAGE_BULBS[2];
    expect(coversOf(lit([x, y]), [at(x + 120, y + 12), at(x, y - 1)])).toEqual(
      [],
    );
  });

  it("keeps their depth in the air: a jump behind it is still behind", () => {
    const [x, y] = WALK_BULBS[4];
    expect(coversOf(lit([x, y]), [at(x, y - 8, -20)])).toEqual([]);
    expect(coversOf(lit([x, y]), [at(x, y + 8, 20)])).toHaveLength(1);
  });

  it("counts a pet in front of it too", () => {
    const [x, y] = WALK_BULBS[4],
      pet = petCover({ x, y: y + 6 }, () => {});
    expect(coversOf(lit([x, y]), [pet])).toEqual([pet]);
  });
});

describe("the covered bulbs' sheet", () => {
  it("keeps one place for all the bulbs one fighter covers", () => {
    const them = at(STAGE_BULBS[2][0], STAGE_BULBS[2][1] + 12),
      other = at(WALK_BULBS[4][0], WALK_BULBS[4][1] + 12),
      groups = groupHidden([
        { bulb: lit(STAGE_BULBS[2]), covers: [them] },
        { bulb: lit(STAGE_BULBS[3]), covers: [them, other] },
        { bulb: lit(WALK_BULBS[4]), covers: [other] },
      ]);
    expect(groups.map((g) => g.bulbs.length)).toEqual([2, 1]);
    // (Everyone in front of any of them is cut out.)
    expect([...groups[0].covers]).toEqual([them, other]);
    expect(groups[0].box).toEqual({
      x0: STAGE_BULBS[2][0] - 9,
      y0: STAGE_BULBS[2][1] - 9,
      x1: STAGE_BULBS[3][0] + 9,
      y1: STAGE_BULBS[3][1] + 9,
    });
  });

  it("packs them close, none over another", () => {
    const boxes = [
        { w: 470, h: 73 },
        { w: 73, h: 300 },
        { w: 300, h: 73 },
        { w: 73, h: 210 },
        { w: 470, h: 73 },
      ],
      { places, w, h } = pack(boxes);
    boxes.forEach((a, i) => {
      const p = places[i];
      expect(p.x + a.w).toBeLessThanOrEqual(w);
      expect(p.y + a.h).toBeLessThanOrEqual(h);
      boxes.slice(i + 1).forEach((b, j) => {
        const o = places[i + 1 + j];
        expect(
          p.x + a.w <= o.x ||
            o.x + b.w <= p.x ||
            p.y + a.h <= o.y ||
            o.y + b.h <= p.y,
        ).toBe(true);
      });
    });
    const used = boxes.reduce((sum, b) => sum + b.w * b.h, 0);
    expect(w * h).toBeLessThan(2 * used);
  });
});
