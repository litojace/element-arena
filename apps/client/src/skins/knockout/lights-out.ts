/* Lumiwick's knockout finish: Lights Out (the key moment, for approval). */

import { USUAL, type KnockoutFinish, type Pt } from "./finish";
import { arcOf, cloud, smoothLine, type Ball } from "./shapes";

const INK = 0x3a1d18;
const PAPER = 0xe8795a;
const PAPER_LIGHT = 0xffb98a;
const RIM = 0xb5342c;
const GOLD = 0xffc85a;
const SMOKE_INK = 0x5a4e5c;
const SMOKE = { ink: SMOKE_INK, shade: 0xcfc6cf, light: 0xf6f1ee };

export const lightsOut: KnockoutFinish = {
  length: 1.35,
  still: 0.75,
  reach: { w: 170, h: 170, feet: 0.9 },
  cues: [],
  full(_behind, front, _t, _rich, body = USUAL) {
    const k = body.r / USUAL.r,
      x = body.x;
    // The lantern hangs beside them, its candle just out.
    const lx = x - 74 * k,
      ly = -74 * k;
    const at = (u: number, v: number): Pt => ({ x: lx + u, y: ly + v });
    // Its ribbons.
    for (const side of [-1, 1]) {
      const r = smoothLine(
        [
          at(side * 17, 17),
          at(side * 27, 22),
          at(side * 30, 12),
          at(side * 39, 17),
        ],
        6,
      );
      front.lineStyle(7.4, INK, 1).strokePoints(r);
      front.lineStyle(4, RIM, 1).strokePoints(r);
    }
    const paper = smoothLine(
      [
        at(-15, 18),
        at(-24, 4),
        at(-24, -12),
        at(-14, -26),
        at(0, -30),
        at(14, -26),
        at(24, -12),
        at(24, 4),
        at(15, 18),
      ],
      5,
    );
    front.fillStyle(PAPER, 1).fillPoints(paper, true);
    front.fillStyle(PAPER_LIGHT, 0.75).fillEllipse(lx - 5, ly - 9, 26, 28);
    front.lineStyle(1.5, RIM, 0.55);
    front.strokePoints(arcOf(lx, ly - 5, 13, 25, 1.75, 4.55, 10));
    front.strokePoints(arcOf(lx, ly - 5, 13, 25, -1.4, 1.4, 10));
    front.lineStyle(2.6, INK, 1).strokePoints(paper, true, true);
    const rim = [at(-17, 15), at(17, 15), at(15, 24), at(-15, 24)];
    front.fillStyle(RIM, 1).fillPoints(rim, true);
    front.lineStyle(2.4, INK, 1).strokePoints(rim, true, true);
    front
      .lineStyle(2, GOLD, 1)
      .lineBetween(lx - 14, ly + 19.5, lx + 14, ly + 19.5);
    // Her tassel.
    front.lineStyle(7.6, INK, 1).lineBetween(lx, ly + 26, lx, ly + 38);
    front.lineStyle(3.8, RIM, 1).lineBetween(lx, ly + 26, lx, ly + 37);
    // Her face: one eye shut, cheeks round from the blow.
    front.lineStyle(3, INK, 1);
    front.strokePoints(arcOf(lx - 7, ly - 4, 4.6, 4, Math.PI, Math.PI * 2, 7));
    front.fillStyle(INK, 1).fillEllipse(lx + 9, ly - 5, 6.6, 9);
    front.fillStyle(0xffffff, 1).fillCircle(lx + 8, ly - 7.4, 1.7);
    front.fillStyle(0xff8f86, 0.9).fillEllipse(lx - 12, ly + 4, 8, 5);
    front.fillStyle(0xff8f86, 0.9).fillEllipse(lx + 16, ly + 4, 8, 5);
    front.fillStyle(INK, 1).fillCircle(lx + 2.5, ly + 6, 3.4);
    // Her wick, cold, and its smoke drifting over them...
    front.fillStyle(INK, 1).fillEllipse(lx, ly - 33, 9, 6);
    front.lineStyle(3, INK, 1).lineBetween(lx, ly - 33, lx + 1, ly - 41);
    const px = x + 72 * k,
      py = -70 * k;
    const trail = smoothLine(
      [
        at(1, -43),
        at(-4, -51),
        at(8, -57),
        { x: x - 34 * k, y: -112 * k },
        { x: x + 4 * k, y: -98 * k },
        { x: x + 34 * k, y: -106 * k },
        { x: px - 12, y: py - 16 },
      ],
      7,
    );
    // Puffs, growing as they drift: smoke, never a pipe.
    const puffs = trail
      .filter((_, i) => i % 3 === 0)
      .map((p, i, all): Ball => [p.x, p.y, 2.6 + (4.6 * i) / all.length]);
    cloud(front, puffs, SMOKE, 1, 1.8);
    // ...into a puff with her own smug face.
    const puff: Ball[] = [
      [-19, 4, 13],
      [-10, -11, 14],
      [8, -13, 14],
      [21, 1, 13],
      [10, 13, 13],
      [-9, 13, 13],
      [0, 0, 18],
    ];
    cloud(
      front,
      puff.map(([u, v, r]) => [px + u, py + v, r]),
      SMOKE,
      1,
      2.4,
    );
    front.lineStyle(3.2, INK, 1);
    front.strokePoints(arcOf(px - 9, py - 5, 5, 4, 0.1, Math.PI - 0.1, 7));
    front.strokePoints(arcOf(px + 9, py - 5, 5, 4, 0.1, Math.PI - 0.1, 7));
    front.strokePoints(
      smoothLine(
        [
          { x: px - 11, y: py + 6 },
          { x: px - 2, y: py + 11 },
          { x: px + 8, y: py + 8 },
          { x: px + 14, y: py + 1 },
        ],
        5,
      ),
    );
    front.fillStyle(0xffb3a6, 0.9).fillEllipse(px - 17, py + 3, 8, 4.6);
    front.fillStyle(0xffb3a6, 0.9).fillEllipse(px + 18, py + 5, 7, 4.2);
  },
  groundLength: 1.1,
  ground() {},
  groundCues: [],
};
