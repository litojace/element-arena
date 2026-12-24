/* Prismell's knockout finish: Curtain Call. */

import { easeOut, hash, life, pop, smooth, span } from "../fx-timing";
import { STREWN, USUAL, type G, type KnockoutFinish } from "./finish";
import { posed } from "./posed";
import {
  arcOf,
  cloud,
  form,
  groundShadow,
  limb,
  star,
  type Ball,
  type Tone,
} from "./shapes";
import { LYING } from "./stand-in";

const INK = 0x3d2440;
const RAINBOW = [0xff9dba, 0xffc88c, 0xfff0ac, 0xabe6bf, 0xa6d8fb, 0xcfbaff];
const ROSE: Tone = {
  ink: 0x4c1526,
  dark: 0xab2349,
  base: 0xe2416b,
  light: 0xff93a8,
};
const LEAF: Tone = {
  ink: 0x22391f,
  dark: 0x3f7a3d,
  base: 0x62a457,
  light: 0xa5d58a,
};
const PUFF: Tone = {
  ink: 0x6d5a80,
  dark: 0xd5c9ea,
  base: 0xf4eefc,
  light: 0xffffff,
};
const LIGHT = 0xfff3cf;

/** A cut rose, its stem to `side`. `down`: 1 once it lies on the floor. */
function rose(
  g: G,
  x: number,
  y: number,
  s: number,
  side: number,
  down: number,
) {
  if (down >= 1) groundShadow(g, x + side * 7 * s, y + 7.5 * s, 42 * s, 1.5);
  limb(
    g,
    [
      { x: x + side * 6 * s, y: y + 2 * s },
      { x: x + side * 16 * s, y: y + 5 * s },
      { x: x + side * 26 * s, y: y + 5 * s },
    ],
    () => 2.4 * s,
    LEAF,
    1.4,
  );
  form(
    g,
    [
      { x: x + side * 13 * s, y: y + 4 * s },
      { x: x + side * 17 * s, y: y - 3 * s },
      { x: x + side * 24 * s, y: y - 3 * s },
      { x: x + side * 20 * s, y: y + 3 * s },
    ],
    LEAF,
    1.5,
  );
  const petals: Ball[] = [0, 1, 2, 3, 4].map((i) => {
    const w = i * 1.257 + 0.4;
    return [x + Math.cos(w) * 4.6 * s, y + Math.sin(w) * 4 * s, 5.2 * s];
  });
  cloud(g, petals, ROSE, 1, 1.7);
  g.fillStyle(ROSE.dark, 1).fillCircle(x, y - 0.4 * s, 4.4 * s);
  g.fillStyle(ROSE.base, 1).fillCircle(x - 0.5 * s, y - 1 * s, 3.4 * s);
  g.lineStyle(1.4, ROSE.ink, 0.85);
  g.strokePoints(arcOf(x, y - 0.6 * s, 4.4 * s, 4 * s, 0.4, 4.4, 9));
  g.strokePoints(arcOf(x, y - 0.8 * s, 1.8 * s, 1.6 * s, 2.8, 6.6, 6));
}

/** Her crystal lamp hangs here: its glass ends at LAMP. */
const LAMP = -74;
/** What starts when (s). It all fades together at the end. */
const LIT = [0.08, 0.34] as const,
  ARCH = [0.14, 0.46] as const,
  THROWN = 0.38,
  OVER = [0.85, 0.98] as const;
/** Each rose: where it lies, its size, its stem's side, when it lands (s
 * after the first is thrown). */
const ROSES = [
  [-36, 14, 0.95, -1, 0.2],
  [35, 15, 0.95, 1, 0.27],
  [-5, 22, 1.05, 1, 0.34],
] as const;
/** Seconds a rose is in the air. */
const FLIGHT = 0.24;

/** The lamp: a cut crystal in a gold mount. */
function lamp(g: G, x: number) {
  const glass = [
    { x: x - 9, y: -88 },
    { x: x + 9, y: -88 },
    { x: x + 6, y: -78 },
    { x, y: LAMP + 2 },
    { x: x - 6, y: -78 },
  ];
  form(
    g,
    glass,
    { ink: INK, dark: 0xa98be6, base: 0xe3d4ff, light: 0xffffff },
    2,
  );
  g.lineStyle(1.2, INK, 0.5).lineBetween(x - 3, -87, x, -73);
  g.lineStyle(1.2, INK, 0.5).lineBetween(x + 4, -87, x, -73);
  form(
    g,
    [
      { x: x - 11, y: -92 },
      { x: x + 11, y: -92 },
      { x: x + 9, y: -86 },
      { x: x - 9, y: -86 },
    ],
    { ink: INK, dark: 0xc98a2c, base: 0xffcf5c, light: 0xfff2bd },
    2,
  );
}

export const curtainCall: KnockoutFinish = {
  length: 1.1,
  still: 0.8,
  reach: { w: 166, h: 142, feet: 0.7 },
  over: LYING,
  hold: (t) => ({ solid: 1 - smooth(span(t, ...OVER)) }),
  cues: [
    { at: 0.1, sound: "story-finish-curtain" },
    { at: THROWN + ROSES[0][4], sound: "story-finish-roses" },
  ],
  full(behind, front, t, rich, body = USUAL) {
    const x = body.x,
      R = body.r + 19,
      top = 79,
      out = 1 - smooth(span(t, ...OVER)),
      on = smooth(span(t, 0, 0.12)) * out;
    if (on <= 0) return;
    // The light comes on with the lamp and runs down to the floor from it.
    const down = easeOut(span(t, ...LIT)),
      lit = smooth(span(t, ...LIT)) * out;
    for (const w of [1, 0.82, 0.64, 0.46]) {
      const wide = 5 * w + ((R - 10) * w - 5 * w) * down,
        y = LAMP - 4 + (5 - LAMP + 4) * down;
      behind.fillStyle(LIGHT, 0.15 * lit).fillPoints(
        [
          { x: x - 5 * w, y: LAMP - 4 },
          { x: x + 5 * w, y: LAMP - 4 },
          { x: x + wide, y },
          { x: x - wide, y },
        ],
        true,
      );
      const pool = smooth(span(t, 0.2, 0.36)) * out;
      if (pool > 0)
        behind
          .fillStyle(LIGHT, 0.24 * pool)
          .fillEllipse(x, 5, (R - 10) * 2 * w, (R - 10) * 0.6 * w);
    }
    // Her rainbow grows from its left foot over them to its right.
    const drawn = smooth(span(t, ...ARCH)),
      end = Math.PI * (1 + drawn),
      steps = Math.max(2, Math.ceil(40 * drawn)),
      arch = (r: number) =>
        arcOf(x, -2, R + r, top + r - 8, Math.PI, end, steps);
    if (drawn > 0) {
      const a = span(t, ARCH[0], ARCH[0] + 0.1) * out;
      RAINBOW.forEach((c, i) =>
        behind.lineStyle(3.7, c, 0.78 * a).strokePoints(arch(8 - i * 3.1)),
      );
      for (const r of [10, -9.4])
        behind.lineStyle(1.3, INK, 0.45 * a).strokePoints(arch(r));
    }
    // Each foot of it lands in a little cloud.
    for (const [side, at] of [
      [-1, ARCH[0] - 0.04],
      [1, ARCH[1] - 0.08],
    ]) {
      const k = pop(span(t, at, at + 0.16));
      if (k <= 0) continue;
      const fx = x + side * R,
        g = posed(behind, {
          about: { x: fx, y: 7 },
          sx: k,
          sy: k,
          a: span(t, at, at + 0.08) * out,
        });
      groundShadow(g, fx, 7, 44, 1.2);
      cloud(
        g,
        [
          [fx - 13, 1, 6.6],
          [fx - 4, -4, 8.4],
          [fx + 6, -3, 7.8],
          [fx + 14, 2, 6],
          [fx, 3, 7],
        ],
        PUFF,
        1,
        1.6,
      );
    }
    lamp(posed(behind, { about: { x, y: -92 }, a: on }), x);
    // Roses, thrown from the house: each comes up in an arc, turning, drops
    // and gives one small hop where it lies.
    for (const [u, v, size, side, land] of ROSES) {
      const lands = THROWN + land,
        k = span(t, lands - FLIGHT, lands),
        hop = span(t, lands, lands + 0.12);
      if (k <= 0) continue;
      const rx = x + u,
        high = 30 * Math.sin(Math.PI * k) + 4 * Math.sin(Math.PI * hop);
      rose(
        posed(front, {
          about: { x: rx, y: v },
          dx: side * 26 * (1 - k),
          dy: 26 * (1 - k) - high,
          turn: side * -2.4 * (1 - k),
          a: smooth(span(k, 0, 0.45)) * out,
        }),
        rx,
        v,
        size,
        side,
        k,
      );
    }
    if (!rich) return;
    for (const [u, v, r, at] of [
      [-R * 0.66, -58, 5.5, 0.34],
      [R * 0.62, -66, 4.5, 0.46],
      [R * 0.8, -34, 3.8, 0.54],
    ]) {
      const a = life(t, at, at + 0.12, 0.8, 0.94);
      if (a <= 0) continue;
      const s = star(x + u, v, r * (0.6 + 0.4 * a), 0.24, 4);
      front.lineStyle(1.8, INK, 0.55 * a).strokePoints(s, true, true);
      front.fillStyle(0xffffff, a).fillPoints(s, true);
    }
  },
  groundLength: 1.1,
  groundCues: [{ at: 0.1, sound: "story-finish-roses" }],
  /** A handful of petals drifts down round them. */
  ground(g, t, rich) {
    STREWN.forEach(([x, y, size], i) => {
      if (!rich && i > 3) return;
      const born = i * 0.04,
        k = easeOut(span(t, born, born + 0.35)),
        a = life(t, born, born + 0.14, 0.72 + born * 0.4, 1.06);
      if (a <= 0) return;
      const pen = posed(g, {
        about: { x, y },
        dy: -9 * (1 - k),
        turn: hash(i) * 6 + 1.6 * (1 - k),
        a,
      });
      form(
        pen,
        [
          { x: x - size, y },
          { x: x - size * 0.3, y: y - size * 0.62 },
          { x: x + size * 0.8, y: y - size * 0.5 },
          { x: x + size * 0.6, y },
          { x: x + size * 0.8, y: y + size * 0.5 },
          { x: x - size * 0.3, y: y + size * 0.62 },
        ],
        ROSE,
        1.2,
      );
    });
  },
};
