import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import {
  contactShadow,
  cutStar,
  softPool,
  solidShape,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import { aboveFloor, faded } from "./pens";
import type { DrawnVictory } from "./victory";

/**
 * Rainbow Fan (Prismell's feat): seven cut crystals, red to violet, shut
 * together behind the winner, click open one after another like a hand of
 * cards out of a broken stone foot; a glint runs across them, and each
 * throws its colour on the floor.
 *
 * Seconds: they stand at 0.2, open at 0.3–0.62, the glint 0.7–1.3 and again
 * 1.7–2.3; they shut 2.3–2.6 and are down in the foot by 2.7, before the
 * rocks sink and fade, 2.66–2.95.
 */
const LENGTH = 3;

interface Crystal {
  /** How far it leans once open, in radians, and how long and wide it is. */
  lean: number;
  long: number;
  wide: number;
  base: number;
  lit: number;
  shade: number;
  ink: number;
}
/** Tall at the sides, short in the middle: the name plate stays clear. */
const CRYSTALS: Crystal[] = (
  [
    [-1.02, 126, 0xf0556b],
    [-0.72, 142, 0xff9a45],
    [-0.36, 101, 0xffd84f],
    [0, 88, 0x57d98d],
    [0.36, 101, 0x4fcdf2],
    [0.72, 142, 0x5d86f5],
    [1.02, 126, 0xb377f2],
  ] as const
).map(([lean, long, base]) => ({
  lean,
  long,
  wide: 12.5,
  base,
  lit: mixColour(base, 0xffffff, 0.62),
  shade: mixColour(base, 0x2a1b5c, 0.42),
  ink: mixColour(base, 0x120a30, 0.78),
}));
const STONE = { ink: 0x2b2438, base: 0x8d86a3, lit: 0xc9c4dc, shade: 0x5c5672 };

/** How far crystal `i` is open: each a click after the one inside it. */
function openAt(i: number, t: number) {
  const at = 0.28 + 0.045 * Math.abs(i - 3) + (i > 3 ? 0.02 : 0),
    k = span(t, at, at + 0.2);
  return (
    (easeOut(k) + 0.09 * Math.sin(k * Math.PI * 2) * (1 - k)) *
    (1 - smoothstep(2.3, 2.6, t))
  );
}
/** How much of them stands out of the foot. */
const upAt = (t: number) =>
  easeOut(span(t, 0.04, 0.26)) * (1 - smoothstep(2.46, 2.7, t) ** 1.5);

/**
 * How long crystal `i` stands when shut. Shorter than the middle one: a fan
 * that opened at full length would sweep through the name plate, and seven
 * tips at one height read as a bunch with its top cut off.
 */
const shutLong = (i: number) => CRYSTALS[3].long - 11 * Math.abs(i - 3);

/** From along a crystal (`v` 0 foot, 1 tip; `w` across it) to the screen. */
function placer(s: Stage, o: Crystal, i: number, t: number) {
  const open = openAt(i, t),
    lean = o.lean * open,
    long = mix(shutLong(i), o.long, Math.min(1, open ** 2)),
    c = Math.cos(lean),
    n = Math.sin(lean),
    // Sinking, it slides down along its own length.
    slid = long * upAt(t) - o.long;
  return (v: number, w: number): Pt => {
    const up = v * o.long + slid,
      side = w * o.wide;
    return s.at({
      x: n * up + c * side,
      y: -8 - c * up + n * side,
    });
  };
}

/** Crystals are hidden below this line, behind the rocks. */
const IN_THE_FOOT = -6;

/** One crystal: a pointed prism, three faces to us and a cut tip. */
function crystal(
  g: G,
  s: Stage,
  o: Crystal,
  i: number,
  t: number,
  plain: boolean,
) {
  const at = placer(s, o, i, t),
    face = (tone: number, pts: Pt[], a = 1) =>
      g.fillStyle(tone, a).fillPoints(pts, true);
  solidShape(
    g,
    [
      at(0, -0.7),
      at(0.62, -1),
      at(0.86, -0.72),
      at(1, 0.06),
      at(0.8, 0.86),
      at(0.6, 1),
      at(0, 0.7),
    ],
    o.base,
    o.ink,
    1.9 * s.u,
  );
  // Left face to the light, right one away from it.
  face(o.lit, [at(0, -0.7), at(0.62, -1), at(0.66, -0.36), at(0, -0.26)]);
  face(o.shade, [at(0, 0.34), at(0.62, 0.42), at(0.6, 1), at(0, 0.7)]);
  // The tip's own cuts.
  face(mixColour(o.lit, 0xffffff, 0.5), [
    at(0.62, -1),
    at(0.86, -0.72),
    at(1, 0.06),
    at(0.66, -0.36),
  ]);
  face(mixColour(o.base, o.lit, 0.45), [
    at(0.66, -0.36),
    at(1, 0.06),
    at(0.62, 0.42),
  ]);
  face(o.shade, [at(0.62, 0.42), at(1, 0.06), at(0.8, 0.86), at(0.6, 1)]);
  if (!plain) {
    // A flaw inside it, and the edge between the faces catching light.
    face(
      o.lit,
      [at(0.2, -0.02), at(0.34, 0.2), at(0.46, 0), at(0.33, -0.12)],
      0.55,
    );
    const a = at(0.03, -0.26),
      b = at(0.66, -0.36),
      c = at(1, 0.06);
    g.lineStyle(1 * s.u, 0xffffff, 0.75).strokePoints([a, b, c]);
  }
  // The glint: a bar of light sliding up it, crystal after crystal.
  for (const from of [0.7, 1.7]) {
    const k = span(t, from + i * 0.055, from + i * 0.055 + 0.3);
    if (k <= 0 || k >= 1) continue;
    const v = mix(0.02, 0.9, k),
      a = Math.sin(Math.PI * k),
      w = (q: number) =>
        (q < 0.62 ? mix(0.7, 1, q / 0.62) : mix(1, 0.3, (q - 0.62) / 0.38)) *
        0.9;
    face(
      0xffffff,
      [
        at(v, -w(v)),
        at(v + 0.09, -w(v + 0.09)),
        at(v + 0.03, w(v)),
        at(v - 0.06, w(v)),
      ],
      0.85 * a,
    );
    const tip = at(1, 0.06),
      star = Math.sin(Math.PI * span(k, 0.55, 1)),
      // Small on the middle ones, just under the name plate.
      big = Math.abs(o.lean) > 0.5 ? 11 : 5;
    cutStar(
      g,
      tip.x,
      tip.y,
      big * star * s.u,
      { ink: o.ink, lit: 0xffffff, shade: o.lit },
      star,
    );
  }
}

/** The foot: broken floor pushed up round where they stand. */
const ROCKS = [
  [-36, -4, 15, 13],
  [36, -4, 16, 14],
  [-20, 0, 16, 18],
  [20, 0, 15, 17],
  [-50, 3, 10, 8],
  [51, 3, 11, 8],
  [0, 3, 19, 15],
];
/** How far under the floor the rocks wait. */
const DEEP = 34;
function foot(canvas: G, s: Stage, t: number, plain: boolean) {
  const up = easeOut(span(t, 0, 0.2)) * (1 - smoothstep(2.66, LENGTH, t));
  if (up <= 0.02) return;
  contactShadow(canvas, s, { x: 0, y: 5, w: 118 }, up);
  // They rise out of the floor whole, and sink back into it; the last of them
  // fades, so no crumbs are left lying.
  const g =
    up < 1
      ? faded(
          aboveFloor(canvas, s.at({ x: 0, y: 9 }).y),
          smoothstep(0.15, 0.5, up),
        )
      : canvas;
  for (const [i, [x, y, w, h]] of ROCKS.entries()) {
    const tilt = (x / 50) * 0.5,
      at = (dx: number, dy: number) =>
        s.at({
          x: x + dx * w + dy * h * tilt * -1,
          y: y + dy * h + (1 - up) * DEEP,
        }),
      top = -0.8 - 0.3 * hash(i);
    solidShape(
      g,
      [
        at(-0.95, 0.12),
        at(-0.8, -0.5),
        at(-0.2, top),
        at(0.5, top * 0.86),
        at(0.95, -0.34),
        at(0.86, 0.14),
      ],
      STONE.base,
      STONE.ink,
      1.7 * s.u,
    );
    g.fillStyle(STONE.lit).fillPoints(
      [at(-0.8, -0.5), at(-0.2, top), at(0.5, top * 0.86), at(0, -0.44)],
      true,
    );
    if (!plain)
      g.fillStyle(STONE.shade).fillPoints(
        [
          at(0, -0.44),
          at(0.5, top * 0.86),
          at(0.95, -0.34),
          at(0.86, 0.14),
          at(0.2, 0.14),
        ],
        true,
      );
  }
}

/** Each crystal's colour thrown on the floor, side by side as in a prism. */
function thrown(g: G, s: Stage, t: number, flat: number, plain: boolean) {
  for (const [i, o] of CRYSTALS.entries()) {
    const k = openAt(i, t);
    if (k <= 0.02) continue;
    softPool(
      g,
      s,
      { x: (i - 3) * 33 * k, y: 6, w: 76, flat: flat * 1.05 },
      o.base,
      0.62 * k * (0.92 + 0.08 * Math.sin(t * 5 + i)),
      plain ? 3 : 7,
    );
  }
}

export const RAINBOW_FAN: DrawnVictory = {
  length: LENGTH,
  still: 0.98,
  reach: { w: 280, h: 158, feet: 0.7 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc);
    thrown(under, s, t, flat, plain);
    if (upAt(t) > 0.03) {
      const pen = aboveFloor(under, s.at({ x: 0, y: IN_THE_FOOT }).y);
      // The outer ones stand behind those nearer the middle.
      for (const i of [0, 6, 1, 5, 2, 4, 3])
        crystal(pen, s, CRYSTALS[i], i, t, plain);
    }
    foot(under, s, t, plain);
  },
};
