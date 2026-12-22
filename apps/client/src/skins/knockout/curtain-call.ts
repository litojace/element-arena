/* Prismell's knockout finish: Curtain Call (the key moment, for approval). */

import { USUAL, type G, type KnockoutFinish } from "./finish";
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

/** A cut rose lying on the floor, its stem to `side`. */
function rose(g: G, x: number, y: number, s: number, side: number) {
  groundShadow(g, x + side * 7 * s, y + 7.5 * s, 42 * s, 1.5);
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

export const curtainCall: KnockoutFinish = {
  length: 1.35,
  still: 0.6,
  reach: { w: 190, h: 120, feet: 0.86 },
  cues: [],
  full(behind, front, _t, rich, body = USUAL) {
    const x = body.x,
      R = body.r + 19,
      top = 79;
    // Her crystal lamp hangs over them: a soft cone of light, and the pool
    // it makes on the floor.
    for (const w of [1, 0.82, 0.64, 0.46]) {
      behind.fillStyle(LIGHT, 0.15).fillPoints(
        [
          { x: x - 5 * w, y: -84 },
          { x: x + 5 * w, y: -84 },
          { x: x + (R - 10) * w, y: 5 },
          { x: x - (R - 10) * w, y: 5 },
        ],
        true,
      );
      behind
        .fillStyle(LIGHT, 0.24)
        .fillEllipse(x, 5, (R - 10) * 2 * w, (R - 10) * 0.6 * w);
    }
    // Her rainbow: a thin, soft band behind them.
    RAINBOW.forEach((c, i) => {
      const r = 8 - i * 3.1;
      behind
        .lineStyle(3.7, c, 0.78)
        .strokePoints(
          arcOf(x, -2, R + r, top + r - 8, Math.PI, Math.PI * 2, 40),
        );
    });
    for (const r of [10, -9.4])
      behind
        .lineStyle(1.3, INK, 0.45)
        .strokePoints(
          arcOf(x, -2, R + r, top + r - 8, Math.PI, Math.PI * 2, 40),
        );
    // Each foot of it lands in a little cloud.
    for (const side of [-1, 1]) {
      const fx = x + side * R;
      groundShadow(behind, fx, 7, 44, 1.2);
      cloud(
        behind,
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
    // The lamp: a cut crystal in a gold mount.
    const lamp = [
      { x: x - 9, y: -88 },
      { x: x + 9, y: -88 },
      { x: x + 6, y: -78 },
      { x, y: -72 },
      { x: x - 6, y: -78 },
    ];
    form(
      behind,
      lamp,
      { ink: INK, dark: 0xa98be6, base: 0xe3d4ff, light: 0xffffff },
      2,
    );
    behind.lineStyle(1.2, INK, 0.5).lineBetween(x - 3, -87, x, -73);
    behind.lineStyle(1.2, INK, 0.5).lineBetween(x + 4, -87, x, -73);
    form(
      behind,
      [
        { x: x - 11, y: -92 },
        { x: x + 11, y: -92 },
        { x: x + 9, y: -86 },
        { x: x - 9, y: -86 },
      ],
      { ink: INK, dark: 0xc98a2c, base: 0xffcf5c, light: 0xfff2bd },
      2,
    );
    // Roses, thrown from the house, lying where they fell.
    rose(front, x - 36, 14, 0.95, -1);
    rose(front, x + 35, 15, 0.95, 1);
    rose(front, x - 5, 22, 1.05, 1);
    if (!rich) return;
    for (const [u, v, r] of [
      [-R * 0.66, -58, 5.5],
      [R * 0.62, -66, 4.5],
      [R * 0.8, -34, 3.8],
    ]) {
      const s = star(x + u, v, r, 0.24, 4);
      front.lineStyle(1.8, INK, 0.55).strokePoints(s, true, true);
      front.fillStyle(0xffffff, 1).fillPoints(s, true);
    }
  },
  groundLength: 1.1,
  ground() {},
  groundCues: [],
};
