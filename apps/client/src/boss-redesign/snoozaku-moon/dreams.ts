// The dreams it fished up: a sheep, a goldfish and a paper boat, each a thing
// you know at once, and none of them one of the raid's runes.
import { rgb, smooth, type Rgb } from "../kit/color";
import { vec, type Vec } from "../kit/view";
import { ball, flow, limb, type Field } from "../sculpt/field";
import { plain } from "../sculpt/materials";
import type { Part } from "../sculpt/scene";
import { any, lumps, posed, spread } from "../sculpt/shapes";

export const DREAMS = ["sheep", "fish", "boat"] as const;
export type Dream = (typeof DREAMS)[number];
const PEN: Rgb = rgb("#24164f");
const fleece = plain({ ramp: ["#a596d0", "#e6d4e6", "#fffaf0", "#ffffff"] }),
  dusk = plain({ ramp: ["#2c1c54", "#5b3f86", "#8466b4", "#b8a0e0"] }),
  orange = plain({
    ramp: ["#a03414", "#ec6a24", "#ffa63c", "#ffe27a"],
    sheen: 0.5,
    wet: 0.8,
  }),
  paper = plain({ ramp: ["#a4748c", "#eab894", "#fff1da", "#ffffff"] });

/** It lies looking to our left. */
function sheep(): Part[] {
  const curls = lumps(
      spread(26).map(({ x, y, z }, id) => ({
        at: vec(4 + x * 13, 1 + y * 8.5, z * 9),
        r: 6.4,
        id,
      })),
      2.4,
    ),
    legs = any(
      ...[-6, 13].flatMap((x) =>
        [-5, 5].map((z) => limb(vec(x, -8, z), vec(x, -20, z), 3, 2.6)),
      ),
    ),
    head = posed(vec(-17, 5, 0), { roll: 0.3 }).field(
      flow([
        [ball(vec(0, 0, 0), vec(7.4, 9.4, 7)), 0.1],
        [ball(vec(4, 5, 8), vec(3, 2.4, 6)), 3],
        [ball(vec(4, 5, -8), vec(3, 2.4, 6)), 3],
      ]),
    );
  const eye = (p: Vec) => Math.hypot(p.x + 21, p.y - 6);
  return [
    {
      name: "fleece",
      field: curls.field,
      paint: (h) => fleece(h, 0.1),
      ink: PEN,
      fold: 3,
    },
    { name: "legs", field: legs, paint: (h) => dusk(h), ink: PEN },
    {
      name: "head",
      field: head,
      // Its eye is shut, on both of its sides.
      paint: (h) =>
        Math.abs(eye(h.p) - 2.6) < 0.8 && h.p.y < 6
          ? [255, 255, 255]
          : dusk(h, 0.05),
      ink: PEN,
    },
  ];
}
function fish(): Part[] {
  const body = ball(vec(-4, 0, 0), vec(17, 12, 8)),
    fan =
      (lean: number): Field =>
      (x, y, z) =>
        posed(vec(11, 0, 0), { roll: lean }).field(
          ball(vec(11, 0, 0), vec(12, 5.4, 2.4)),
        )(x, y, z);
  return [
    {
      name: "fish",
      field: flow([
        [body, 0.1],
        [fan(0.62), 4],
        [fan(-0.62), 4],
        [ball(vec(-3, 11, 0), vec(8, 5, 2)), 4],
      ]),
      paint: (h) => {
        const { x, y } = h.p,
          eye = Math.hypot(x + 14, y - 2.4);
        if (eye < 2.6) return eye < 1 ? [255, 255, 255] : PEN;
        const belly = smooth(2, -8, y) * 0.16,
          scale =
            x > -8 && x < 8 ? 0.06 * Math.sin(x * 1.3) * Math.sin(y * 1.3) : 0;
        return orange(h, belly + scale);
      },
      ink: PEN,
      fold: 2.4,
    },
  ];
}
/** A flat-sided solid: the middle of each side, and which way it faces. */
const facets =
  (sides: [Vec, Vec][]): Field =>
  (x, y, z) => {
    let d = -Infinity;
    for (const [at, out] of sides) {
      const l = Math.hypot(out.x, out.y, out.z);
      d = Math.max(
        d,
        ((x - at.x) * out.x + (y - at.y) * out.y + (z - at.z) * out.z) / l,
      );
    }
    return d - 0.8;
  };
/** Folded of one sheet: a hull with two peaked ends, and its sail between. */
function boat(): Part[] {
  const hull = facets([
      [vec(0, -14, 0), vec(0, -1, 0)],
      [vec(-14, -14, 0), vec(-1, -0.62, 0)],
      [vec(14, -14, 0), vec(1, -0.62, 0)],
      [vec(0, -14, 5), vec(0, -0.3, 1)],
      [vec(0, -14, -5), vec(0, -0.3, -1)],
      // Its rim dips from each peak to the sail.
      [vec(0, -4, 0), vec(-0.34, 1, 0)],
    ]),
    other = facets([
      [vec(0, -14, 0), vec(0, -1, 0)],
      [vec(-14, -14, 0), vec(-1, -0.62, 0)],
      [vec(14, -14, 0), vec(1, -0.62, 0)],
      [vec(0, -14, 5), vec(0, -0.3, 1)],
      [vec(0, -14, -5), vec(0, -0.3, -1)],
      [vec(0, -4, 0), vec(0.34, 1, 0)],
    ]),
    sail = facets([
      [vec(0, 20, 0), vec(1, 0.52, 0)],
      [vec(0, 20, 0), vec(-1, 0.52, 0)],
      [vec(0, 20, 0), vec(0, 0.2, 1)],
      [vec(0, 20, 0), vec(0, 0.2, -1)],
      [vec(0, -10, 0), vec(0, -1, 0)],
    ]);
  return [
    {
      name: "hull",
      field: any(hull, other),
      paint: (h) => paper(h, 0.12),
      ink: PEN,
      feel: 0.4,
    },
    {
      name: "sail",
      field: sail,
      // The fold down its middle: one side is turned from the light.
      paint: (h) => paper(h, h.p.x > 0 ? -0.12 : 0.14),
      ink: PEN,
      feel: 0.4,
    },
  ];
}
export const dreamParts = (dream: Dream): Part[] =>
  ({ sheep, fish, boat })[dream]();
