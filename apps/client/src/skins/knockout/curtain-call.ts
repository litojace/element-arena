/* Prismell's knockout finish: Curtain Call (the key moment, for approval). */

import { USUAL, type G, type KnockoutFinish } from "./finish";
import { arcOf, star } from "./shapes";

const INK = 0x3d2440;
const RAINBOW = [0xff8fb1, 0xffc27a, 0xfff0a0, 0x9fe8b8, 0x9ad4ff, 0xc9b1ff];
const ROSE = 0xe8406c;
const ROSE_DARK = 0xb3264f;
const LEAF = 0x5fa35a;

function rose(g: G, x: number, y: number, s: number, side: number) {
  const tip = { x: x + side * 24 * s, y: y + 7 * s };
  g.lineStyle(4.6 * s, INK, 1).lineBetween(x, y, tip.x, tip.y);
  g.lineStyle(2.4 * s, LEAF, 1).lineBetween(x, y, tip.x, tip.y);
  g.fillStyle(INK, 1).fillEllipse(
    x + side * 14 * s,
    y + 0.5 * s,
    13 * s,
    8 * s,
  );
  g.fillStyle(LEAF, 1).fillEllipse(
    x + side * 14 * s,
    y + 0.5 * s,
    10 * s,
    5 * s,
  );
  g.fillStyle(INK, 1).fillCircle(x, y, 10.4 * s);
  g.fillStyle(ROSE_DARK, 1).fillCircle(x, y, 8.6 * s);
  g.fillStyle(ROSE, 1).fillCircle(x - 1.2 * s, y - 1.4 * s, 7 * s);
  g.lineStyle(1.7 * s, ROSE_DARK, 1);
  g.strokePoints(arcOf(x - 1 * s, y - 1 * s, 4.4 * s, 4 * s, 0.2, 4.2, 8));
  g.strokePoints(arcOf(x - 0.6 * s, y - 1 * s, 1.9 * s, 1.8 * s, 2.6, 6.8, 6));
}

export const curtainCall: KnockoutFinish = {
  length: 1.35,
  still: 0.6,
  reach: { w: 170, h: 130, feet: 0.86 },
  cues: [],
  full(behind, front, _t, rich, body = USUAL) {
    const x = body.x,
      k = body.r / USUAL.r;
    // A soft light from above, thinner the higher it goes, so it never
    // ends in an edge.
    const wide = (v: number) => (14 + 50 * (1 + v / 170)) * k;
    for (let i = 0; i < 9; i++) {
      const top = -170 + i * 19,
        low = top + 19.5;
      behind.fillStyle(0xfff6d8, 0.05 + 0.045 * i).fillPoints(
        [
          { x: x - wide(top), y: top * k },
          { x: x + wide(top), y: top * k },
          { x: x + wide(low), y: low * k },
          { x: x - wide(low), y: low * k },
        ],
        true,
      );
    }
    for (const w of [1.1, 0.95, 0.8])
      behind
        .fillStyle(0xfff6d8, 0.24)
        .fillEllipse(x, 4, 132 * k * w, 36 * k * w);
    // Her rainbow, behind them.
    const R = 70 * k;
    behind
      .lineStyle(33, INK, 0.85)
      .strokePoints(arcOf(x, -2, R, R * 1.16, Math.PI, Math.PI * 2, 30));
    RAINBOW.forEach((c, i) => {
      const r = R + 13 - i * 5.2;
      behind
        .lineStyle(7.2, c, 1)
        .strokePoints(arcOf(x, -2, r, r * 1.16, Math.PI, Math.PI * 2, 30));
    });
    // Roses, thrown from the house.
    rose(front, x - 44 * k, 8, 1.05, -1);
    rose(front, x + 42 * k, 9, 1.05, 1);
    rose(front, x - 6 * k, 17, 1.15, 1);
    if (!rich) return;
    for (const [u, v, r] of [
      [-40, -92, 9],
      [44, -82, 7],
      [58, -44, 5],
      [-62, -40, 6],
    ]) {
      const s = star(x + u * k, v * k, r, 0.24, 4);
      front.lineStyle(2.4, INK, 0.8).strokePoints(s, true, true);
      front.fillStyle(0xffffff, 1).fillPoints(s, true);
    }
  },
  groundLength: 1.1,
  ground() {},
  groundCues: [],
};
