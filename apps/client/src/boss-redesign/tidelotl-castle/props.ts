// What it wears and holds: the big pearl, two cockles, a flag, a toy spade,
// and, once beaten, its own bucket on its head and a white flag.
import { smooth } from "../kit/color";
import { blend } from "../kit/solid";
import { vec, type Vec, type View } from "../kit/view";
import { ball, flow, limb, type Field } from "../solids/field";
import { bounded, box, rolled } from "../solids/placed";
import type { Part } from "../solids/scene";
import { GRIP } from "./crab";
import { creamOf, pearlOf, stuff, toyOf } from "./materials";
import type { Materials } from "./palette";
import { PEARL_R } from "./shape";

export const pearl = (m: Materials, at: Vec): Part => ({
  name: "pearl",
  field: ball(at, vec(PEARL_R, PEARL_R, PEARL_R)),
  ink: m.ink.pearl,
  paint: pearlOf(m),
});
/** A ribbed shell pressed in the sand. */
export function cockle(m: Materials, at: Vec, r: number, roll: number): Part {
  const cream = creamOf(m),
    placed = rolled(at, roll);
  return {
    name: `cockle${at.x}`,
    field: placed.field(ball(vec(0, 0, 0), vec(r, r * 0.86, r * 0.5))),
    ink: m.ink.shell,
    paint({ p }, lit) {
      const q = placed.own(p.x, p.y, p.z);
      return cream(lit, 0.08 + 0.12 * Math.cos(Math.atan2(q.x, q.y + r) * 14));
    },
  };
}

// ── its flag ──
export const MAST_TALL = 50;
export const mast = (m: Materials, foot: Vec, lean = 0): Part => {
  const cream = creamOf(m);
  return {
    name: "mast",
    field: limb(
      foot,
      vec(foot.x + lean * MAST_TALL, foot.y + MAST_TALL, foot.z),
      3.4,
      3,
    ),
    ink: m.ink.sand,
    paint: (_, lit) => cream(lit),
  };
};
/** How many steps its flutter has. */
export const FLUTTER = 6;
/** The cloth from the top of its mast, `step` of the way through its flutter. */
export function cloth(m: Materials, step: number): Part {
  const weed = stuff(m.cloth, { hard: 0.5, soft: 0.3 }),
    beat = (step / FLUTTER) * Math.PI * 2,
    wave = (u: number) => Math.sin(u * 5 - beat) * 5 * Math.min(1, u * 2);
  return {
    name: "cloth",
    field: (x, y, z) => {
      const u = x / 46,
        w = wave(u);
      return (
        Math.max(
          Math.abs(y + 15 + w * 0.6) - 15 * (1 - 0.55 * u),
          Math.abs(z - w) - 2.4,
          -x,
          x - 46,
        ) * 0.7
      );
    },
    ink: m.ink.cloth,
    paint: ({ p }, lit) => weed(lit, 0.12 + wave(p.x / 46 + 0.12) * 0.022),
  };
}

// ── what its claw is shut on ──
/** How far what it holds leans back in the grip: its foot lies on the palm. */
const LEAN = 0.62;
/** A solid that stands along y, through the grip at its origin. */
const gripped =
  (field: Field): Field =>
  (x, y, z) => {
    const c = Math.cos(LEAN),
      s = Math.sin(LEAN),
      b = y - GRIP.y,
      d = z - GRIP.z;
    return field(x - GRIP.x, b * c - d * s, d * c + b * s);
  };
/** Blade down and a little aslant, its tip under the origin. */
const upended = rolled(vec(0, 56, 0), Math.PI - 0.24).field;
/** In its claw, or `stuck` by its blade in the sand at the origin, handle up. */
export const spade = (m: Materials, stuck = false): Part => {
  const toy = toyOf(m);
  return {
    name: "spade",
    field: (stuck ? upended : gripped)(
      bounded(
        vec(0, 28, 0),
        72,
        flow([
          [limb(vec(0, -36, 0), vec(0, 34, 0), 5, 5), 0.1],
          [limb(vec(-11, -38, 0), vec(11, -38, 0), 5.4, 5.4), 3],
          [
            (x, y, z) =>
              Math.max(
                box(vec(20, 26, 4), 4)(x, y - 56, z),
                Math.abs(x) * 0.75 + (y - 86) * 0.66,
              ),
            4,
          ],
        ]),
      ),
    ),
    ink: m.ink.toy,
    paint: (_, lit) => toy(lit, -0.24),
  };
};
/** Which way round its pole a cloth is spread to the eye, never edge-on. */
function spreadTo(view: View) {
  const across = view.turn(vec(1, 0, 0)).x,
    ahead = view.turn(vec(0, 0, 1)).x,
    side = across < 0 ? -1 : 1,
    long = Math.hypot(across, ahead);
  return { c: (side * across) / long, s: (side * ahead) / long };
}
/** The white flag: it gives in. */
export function truce(m: Materials, view: View): Part[] {
  const [cream, linen] = [creamOf(m), stuff(m.linen, { soft: 0.2 })],
    { c, s } = spreadTo(view),
    wave = (u: number) => Math.sin(u * 5.4) * 5;
  return [
    {
      name: "pole",
      field: gripped(limb(vec(0, -34, 0), vec(0, 104, 0), 4, 3.4)),
      ink: m.ink.sand,
      paint: (_, lit) => cream(lit),
    },
    {
      name: "truce",
      field: gripped((px, y, pz) => {
        const x = px * c + pz * s,
          z = pz * c - px * s,
          w = wave(-x / 58);
        return (
          (Math.max(
            Math.abs(y - 80 + w * 0.7) - 20,
            Math.abs(x + 29) - 29,
            Math.abs(z - w) - 2.5,
          ) -
            1) *
          0.7
        );
      }),
      ink: m.ink.sand,
      paint: (_, lit) => linen(lit, 0.08),
    },
  ];
}

// ── its bucket ──
const TIPPED = rolled(vec(4, 34, -16), -0.16);
/** Come down over its head, from between its eyestalks. */
export function bucket(m: Materials): Part {
  const [toy, cream] = [toyOf(m), creamOf(m)];
  return {
    name: "bucket",
    field: TIPPED.field((x, y, z) => {
      const side =
          Math.hypot(x, z) - (52 - y * 0.2 + 5 * smooth(9, 5, Math.abs(y - 5))),
        up = Math.abs(y - 32) - 34;
      return (
        (Math.hypot(Math.max(side + 5, 0), Math.max(up + 5, 0)) +
          Math.min(0, Math.max(side + 5, up + 5)) -
          5) *
        0.8
      );
    }),
    ink: m.ink.toy,
    paint({ p }, lit) {
      const { y } = TIPPED.own(p.x, p.y, p.z);
      return blend(
        toy(lit, 0.05),
        cream(lit, 0.1),
        smooth(23.5, 25, y) * smooth(46, 44.5, y),
      );
    },
  };
}
