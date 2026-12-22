/* Inkpurr's knockout finish: Copycat Splat. */

import { easeIn, easeOut, life, pop, smooth, span } from "../fx-timing";
import { STREWN, USUAL, type G, type KnockoutFinish, type Pt } from "./finish";
import { posed } from "./posed";
import {
  arcOf,
  crescent,
  form,
  groundShadow,
  limb,
  smoothLine,
  type Tone,
} from "./shapes";

const INKPURR: Tone = {
  ink: 0x1a0c33,
  dark: 0x3b1f73,
  base: 0x5e37a6,
  light: 0x9a74e0,
};
const GOLD: Tone = {
  ink: 0x4a2c0c,
  dark: 0xd98f2a,
  base: 0xffc84d,
  light: 0xfff0b8,
};
const EAR = 0xd59ae6;
const BLUSH = 0xe75fa8;

/** One of the three copies. */
interface Copy {
  /** The middle of its puddle, and its size. */
  x: number;
  y: number;
  s: number;
  /** Which way it looks: -1 left, 1 right, or on the way between. */
  look: number;
  /** The side its tail comes out on, and whether it lies along the floor
   * (clear of a paw held up beside it). */
  tail: -1 | 1;
  low: boolean;
  /** Whom it blames. */
  at: readonly Pt[];
  /** How far its paws are out, 0..1. */
  point: number;
}

/** A paw out at `to`, a toe extended, from the body's side at `from`. */
function paw(g: G, from: Pt, to: Pt, s: number, out: number) {
  const aim = Math.atan2(to.y - from.y, to.x - from.x),
    reach = (k: number): Pt => ({
      x: from.x + Math.cos(aim) * k * s * out,
      y: from.y + Math.sin(aim) * k * s * out,
    });
  limb(g, [reach(0), reach(6), reach(13)], () => 6.6 * s, INKPURR, 1.9);
  limb(g, [reach(13), reach(21)], () => 3.4 * s, INKPURR, 1.7);
}

/** The ink it comes out of. */
function puddle(g: G, x: number, y: number, s: number, k: number, a: number) {
  const pen = posed(g, { about: { x, y }, sx: k, sy: k, a });
  groundShadow(pen, x, y + 3 * s, 62 * s, 1.2);
  pen.fillStyle(INKPURR.ink, 1).fillEllipse(x, y + 1 * s, 48 * s, 12 * s);
  pen.fillStyle(INKPURR.dark, 1).fillEllipse(x, y, 42 * s, 8 * s);
}

/**
 * One ink copy of him, out of its puddle: round, cat-eared, a tail that ends
 * in his moon, a paw out at each one it blames.
 */
function copycat(g: G, { x, y, s, look, tail, low, at, point }: Copy) {
  const p = (u: number, v: number): Pt => ({ x: x + u * s, y: y + v * s });
  // His tail behind him, and the moon at its tip.
  const curl = low
    ? [p(tail * 12, -5), p(tail * 24, 0), p(tail * 34, 1), p(tail * 41, -3)]
    : [
        p(tail * 13, -7),
        p(tail * 26, -6),
        p(tail * 32, -17),
        p(tail * 27, -29),
      ];
  limb(g, smoothLine(curl, 6), (k) => (9 - 4 * k) * s, INKPURR, 1.8);
  const moon = low ? p(tail * 47, -7) : p(tail * 25, -34);
  form(g, crescent(moon.x, moon.y, 7 * s, tail > 0 ? -0.3 : 2.6), GOLD, 1.6);
  // Held up on both sides, his paws come from behind it, below the face.
  const both = at.length > 1;
  if (both && point > 0)
    for (const to of at)
      paw(g, p(Math.sign(to.x - x) * 17, -8), to, s, point * 1.45);
  // One round body, two ears.
  const body = [
    ...arcOf(x, y - 19 * s, 21 * s, 19 * s, -0.56, Math.PI + 0.56, 30),
    p(-17.5, -47),
    p(-7.5, -37.4),
    p(0, -38.4),
    p(7.5, -37.4),
    p(17.5, -47),
  ];
  form(g, body, INKPURR, 2.3);
  for (const side of [-1, 1])
    g.fillStyle(EAR, 0.9).fillPoints(
      [p(side * 15.6, -42.6), p(side * 14.6, -34), p(side * 9.6, -36.6)],
      true,
    );
  g.lineStyle(2.2 * s, 0xc7adf7, 0.75).strokePoints(
    arcOf(x, y - 19 * s, 17 * s, 15 * s, 3.3, 3.95, 7),
  );
  // His face, turned the way he looks: lids half down, cheeks up.
  const f = (u: number, v: number) => p(u + look * 3.4, v);
  form(g, [f(0, -37), f(2.6, -33), f(0, -29), f(-2.6, -33)], GOLD, 1.2);
  for (const side of [-1, 1]) {
    const e = f(side * 8.4, -23);
    g.fillStyle(INKPURR.ink, 1).fillEllipse(e.x, e.y, 12 * s, 9.6 * s);
    g.fillStyle(GOLD.base, 1).fillEllipse(e.x, e.y + 0.5 * s, 9.6 * s, 7.4 * s);
    g.fillStyle(INKPURR.ink, 1).fillEllipse(
      e.x + look * 1.8 * s,
      e.y + 1 * s,
      3 * s,
      6 * s,
    );
    // The lid, level: smug, not cross.
    g.fillStyle(INKPURR.base, 1).fillPoints(
      arcOf(e.x, e.y - 0.4 * s, 6.4 * s, 5.4 * s, Math.PI, Math.PI * 2, 8),
      true,
    );
    g.lineStyle(2.1 * s, INKPURR.ink, 1).strokePoints([
      { x: e.x - 6.4 * s, y: e.y - (side < 0 ? -0.6 : 0.6) * s },
      { x: e.x + 6.4 * s, y: e.y - (side < 0 ? 0.6 : -0.6) * s },
    ]);
    g.fillStyle(BLUSH, 0.6).fillEllipse(
      e.x + side * 3.4 * s,
      e.y + 6.6 * s,
      7 * s,
      3.6 * s,
    );
  }
  const tooth = -tail;
  // A wide cat grin, shut, its ends curled up, and one small tooth.
  const grin = smoothLine(
    [
      f(-9, -16.6),
      f(-6, -13.4),
      f(-1.6, -14),
      f(0, -16),
      f(1.6, -14),
      f(6, -13.4),
      f(9, -16.6),
    ],
    5,
  );
  g.fillStyle(0xfff6e4, 1).fillPoints(
    [f(tooth * 3.4, -13.6), f(tooth * 6.6, -13.4), f(tooth * 5, -9.8)],
    true,
  );
  g.lineStyle(2 * s, INKPURR.ink, 1).strokePoints(grin);
  if (both) return;
  // One paw out in front of him, the other to his chest (who, me?).
  const chest = p(tail * 6.5, -6.4);
  g.fillStyle(INKPURR.ink, 1).fillEllipse(chest.x, chest.y, 12 * s, 10 * s);
  g.fillStyle(INKPURR.light, 1).fillEllipse(chest.x, chest.y, 8.6 * s, 6.8 * s);
  if (point > 0) paw(g, p(-tail * 14, -13), at[0], s, point);
}

/** They have melted back into their puddles, and those dried, here (s). */
const MELT = [0.8, 0.94] as const,
  DRY = [0.88, 0.99] as const;

export const copycatSplat: KnockoutFinish = {
  length: 1.1,
  still: 0.66,
  reach: { w: 220, h: 110, feet: 0.72 },
  hold: (t) => ({ solid: 1 - smooth(span(t, ...DRY)) }),
  cues: [
    { at: 0.02, sound: "story-finish-splat" },
    { at: 0.36, sound: "story-finish-mew" },
  ],
  full(behind, front, t, rich, body = USUAL) {
    // Round the fallen one and clear of them. The two at the sides blame the
    // one in front; he blames them both. No paw points across the fighter.
    const out = body.r + 30,
      left = { x: body.x - out, y: 0 },
      right = { x: body.x + out, y: 0 },
      near = { x: body.x, y: body.y + body.r + 52 },
      nose = { x: near.x, y: near.y - 22 };
    const melt = easeIn(span(t, ...MELT)),
      dry = 1 - smooth(span(t, ...DRY));
    if (dry <= 0) return;
    // He looks from one to the other, and back at the first.
    const glance =
      -1 + 2 * smooth(span(t, 0.44, 0.54)) - 2 * smooth(span(t, 0.66, 0.75));
    const copies: (Copy & { born: number })[] = [
      {
        ...left,
        s: 1.1,
        look: 1,
        tail: -1,
        low: false,
        at: [nose],
        point: 0,
        born: 0,
      },
      {
        ...right,
        s: 1.1,
        look: -1,
        tail: 1,
        low: false,
        at: [nose],
        point: 0,
        born: 0.05,
      },
      {
        ...near,
        s: 1.14,
        look: glance,
        tail: 1,
        low: true,
        at: [
          { x: left.x, y: left.y - 18 },
          { x: right.x, y: right.y - 18 },
        ],
        point: 0,
        born: 0.1,
      },
    ];
    for (const c of copies) {
      const { born, x, y, s } = c,
        spread = easeOut(span(t, born, born + 0.14)),
        up = pop(span(t, born + 0.07, born + 0.25)) * (1 - melt);
      if (spread <= 0) continue;
      puddle(front, x, y, s, spread * (0.7 + 0.3 * dry), spread * dry);
      if (up <= 0.03) continue;
      // Each blames with a small jab as the paw comes out, and one more.
      const point =
        pop(span(t, born + 0.24, born + 0.36)) *
        (1 -
          0.2 * life(t, born + 0.42, born + 0.48, born + 0.48, born + 0.55)) *
        (1 - span(t, MELT[0] - 0.04, MELT[0] + 0.08));
      // Out of the ink thin and tall, back into it wide and flat.
      copycat(
        posed(front, {
          about: { x, y },
          sx: Math.min(1, 0.6 + 0.4 * up) + 0.25 * melt,
          sy: up,
          a: span(t, born + 0.07, born + 0.13) * (1 - span(melt, 0.7, 1)),
        }),
        { ...c, point },
      );
    }
    if (!rich) return;
    // Drops thrown up as they come out, gone before they land.
    for (const [i, { x, y, born }] of copies.entries())
      for (const side of [-1, 1]) {
        const k = span(t, born + 0.05, born + 0.36);
        if (k <= 0 || k >= 1) continue;
        behind
          .fillStyle(INKPURR.dark, life(k, 0, 0.15, 0.55, 1))
          .fillCircle(
            x + side * (10 + (16 + 5 * i) * k),
            y - 4 - 46 * Math.sin(k * 2.6),
            3.4 - 1.4 * k,
          );
      }
  },
  groundLength: 1.1,
  groundCues: [{ at: 0.04, sound: "story-finish-splat" }],
  /** Little ink drops with his ears look up out of the floor and sink. */
  ground(g, t, rich) {
    STREWN.forEach(([x, y, size], i) => {
      if (!rich && i > 3) return;
      const born = i * 0.05,
        k = pop(span(t, born, born + 0.2)) * (1 - easeIn(span(t, 0.82, 1.04))),
        a = span(t, born, born + 0.1) * (1 - span(t, 0.92, 1.05));
      if (k <= 0.03 || a <= 0) return;
      const r = size * 0.95,
        pen = posed(g, { about: { x, y }, sy: k, a });
      form(
        pen,
        [
          ...arcOf(x, y - r * 0.55, r, r * 0.8, -0.7, Math.PI + 0.7, 12),
          { x: x - r * 0.75, y: y - r * 1.75 },
          { x: x - r * 0.3, y: y - r * 1.25 },
          { x: x + r * 0.3, y: y - r * 1.25 },
          { x: x + r * 0.75, y: y - r * 1.75 },
        ],
        INKPURR,
        1.2,
      );
      for (const side of [-1, 1])
        pen
          .fillStyle(GOLD.base, 1)
          .fillEllipse(x + side * r * 0.36, y - r * 0.66, r * 0.4, r * 0.26);
    });
  },
};
