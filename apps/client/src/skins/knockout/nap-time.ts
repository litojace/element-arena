/* Snoozaku's knockout finish: Nap Time (the key moment, for approval). */

import { USUAL, type KnockoutFinish, type Pt } from "./finish";
import {
  arcOf,
  band,
  cloud,
  crescent,
  form,
  groundShadow,
  smoothLine,
  star,
  type Ball,
  type Tone,
} from "./shapes";

const INK = 0x33265a;
const PILLOW: Tone = {
  ink: INK,
  dark: 0xb9abe6,
  base: 0xe4dcfa,
  light: 0xffffff,
};
const FLEECE: Tone = {
  ink: INK,
  dark: 0xe0cda8,
  base: 0xfff3dc,
  light: 0xffffff,
};
const QUILT: Tone = {
  ink: INK,
  dark: 0x47368c,
  base: 0x6b57ba,
  light: 0x9c8ae6,
};
const LINING: Tone = {
  ink: INK,
  dark: 0xa595e0,
  base: 0xcdc1f5,
  light: 0xf0eaff,
};
const GOLD: Tone = {
  ink: 0x5a3c10,
  dark: 0xe09c34,
  base: 0xffd35a,
  light: 0xfff2bd,
};
const RAISED = 15;

export const napTime: KnockoutFinish = {
  length: 1.35,
  still: 0.6,
  reach: { w: 140, h: 116, feet: 0.86 },
  cues: [],
  /** Up on the pillow. */
  lift: () => RAISED,
  full(behind, front, _t, _rich, body = USUAL) {
    const x = body.x,
      // The room they really take, side to side.
      wide = Math.max(34, Math.min(56, (body.edge[0] + body.edge[24]) / 2)),
      k = wide / 40;
    groundShadow(behind, x, 7, wide * 2.7, 1.7);
    // The cloud pillow, pressed down in the middle by them.
    const pillow: Ball[] = [
      [-41, -14, 11.5],
      [-46, -3, 11],
      [-30, -7, 14],
      [-14, -7, 11],
      [0, -6, 10.5],
      [14, -7, 11],
      [30, -7, 14],
      [46, -3, 11],
      [41, -14, 11.5],
    ];
    cloud(
      behind,
      pillow.map(([u, v, r]) => [x + u * k, v, r]),
      PILLOW,
      1,
      2.1,
    );
    // His quilt, over them from the waist down: it rises where they do and
    // falls to the pillow at both sides.
    const top = Math.min(-20, body.y - RAISED + 24),
      at = (u: number, v: number): Pt => ({ x: x + u * k, y: v });
    const hem = smoothLine(
      [
        at(-42, -9),
        at(-30, top + 7),
        at(-13, top + 1),
        at(4, top),
        at(20, top + 3),
        at(33, top + 9),
        at(43, -8),
      ],
      6,
    );
    const quilt = [
      ...hem,
      ...smoothLine(
        [
          at(48, 5),
          at(33, 12),
          at(18, 9),
          at(2, 13),
          at(-15, 9),
          at(-31, 12),
          at(-47, 5),
        ],
        6,
      ),
    ];
    form(front, quilt, QUILT, 2.3);
    // Where it folds over them.
    front.lineStyle(1.7, INK, 0.5);
    for (const fold of [
      [at(-22, top + 9), at(-27, top + 18), at(-31, 6)],
      [at(22, top + 9), at(27, top + 18), at(32, 5)],
      [at(-3, top + 14), at(-1, top + 22), at(2, 8)],
    ])
      front.strokePoints(smoothLine(fold, 5));
    for (const [u, v, r] of [
      [-13, top + 16, 5],
      [11, top + 17, 5.6],
      [-36, -3, 4],
      [38, -2, 4],
    ])
      front
        .fillStyle(GOLD.base, 1)
        .fillPoints(star(x + u * k, v, r, 0.46), true);
    // Turned down at the top.
    const cuff = band(hem.slice(2, -2), (n) => 4 + 4.6 * Math.sin(n * Math.PI));
    form(front, cuff, LINING, 1.9);
    for (const side of [-1, 1])
      cloud(
        front,
        [
          [x + side * 48 * k - 2, 6, 4],
          [x + side * 48 * k + 2, 6.4, 4],
          [x + side * 48 * k, 3.4, 4],
        ],
        FLEECE,
        1,
        1.6,
      );
    // One snore bubble, and the moon off his cap.
    const bx = x + Math.max(36, 29 * k),
      by = -76;
    front.fillStyle(0xbfe3ff, 0.5).fillCircle(bx, by, 14);
    front.lineStyle(2.1, INK, 0.9).strokeCircle(bx, by, 14);
    front
      .lineStyle(2.8, 0xffffff, 0.95)
      .strokePoints(arcOf(bx, by, 9.4, 9.4, 3.4, 4.5));
    front.fillStyle(0xbfe3ff, 0.7).fillCircle(bx - 15, by + 15, 3.6);
    front.lineStyle(1.6, INK, 0.85).strokeCircle(bx - 15, by + 15, 3.6);
    form(front, crescent(x - Math.max(42, 38 * k), -78, 10), GOLD, 1.8);
    form(front, star(x - 7 * k, -87, 4.6, 0.46), GOLD, 1.3);
  },
  groundLength: 1.1,
  ground() {},
  groundCues: [],
};
