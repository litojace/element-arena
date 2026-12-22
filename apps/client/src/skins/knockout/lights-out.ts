/* Lumiwick's knockout finish: Lights Out (the key moment, for approval). */

import { USUAL, type G, type KnockoutFinish, type Pt } from "./finish";
import {
  arcOf,
  band,
  cloud,
  form,
  groundShadow,
  smoothLine,
  type Ball,
  type Tone,
} from "./shapes";

const INK = 0x40170f;
const PAPER: Tone = {
  ink: INK,
  dark: 0xd2502e,
  base: 0xf68a55,
  light: 0xffd9a0,
};
const RED: Tone = {
  ink: INK,
  dark: 0x9c2318,
  base: 0xd8402b,
  light: 0xff8a63,
};
const GOLD: Tone = {
  ink: 0x5a3208,
  dark: 0xdb8b22,
  base: 0xffc64f,
  light: 0xfff2b8,
};
const SMOKE: Tone = {
  ink: 0x55495f,
  dark: 0xbfb4c6,
  base: 0xe9e3ee,
  light: 0xffffff,
};

/** Her: a sky lantern, puffing her cheeks at whoever is on her right. */
function lumiwick(g: G, x: number, y: number) {
  const at = (u: number, v: number): Pt => ({ x: x + u, y: y + v });
  groundShadow(g, x, 4, 40, 1.2);
  // Two silk ribbons, streaming back as she comes down.
  for (const side of [-1, 1])
    form(
      g,
      band(
        smoothLine(
          [
            at(side * 13, 18),
            at(side * 21, 11),
            at(side * 28, 13),
            at(side * 34, 5),
            at(side * 43, 4),
          ],
          6,
        ),
        (k) => 3.4 + 4.2 * Math.sin(k * 2.6) * (1 - k * 0.35) - 2.4 * k,
      ),
      RED,
      1.6,
    );
  // Tassel, flame, paper, rim.
  form(
    g,
    [
      at(-1.6, 25),
      at(1.6, 25),
      at(5.5, 37),
      at(2, 35.6),
      at(-0.4, 38.4),
      at(-2.6, 35.6),
      at(-5.4, 36.4),
    ],
    RED,
    1.6,
  );
  form(g, arcOf(x, y + 25, 2.8, 2.8, 0, Math.PI * 2, 10), GOLD, 1.3);
  form(
    g,
    smoothLine(
      [at(-4, -27), at(-5.4, -32), at(0, -40), at(4.6, -32), at(4, -27)],
      5,
    ),
    GOLD,
    1.8,
  );
  form(
    g,
    smoothLine(
      [
        at(-13, 15),
        at(-20, 3),
        at(-21.5, -9),
        at(-15, -21),
        at(0, -27),
        at(15, -21),
        at(21.5, -9),
        at(20, 3),
        at(13, 15),
      ],
      5,
    ),
    PAPER,
    2.3,
  );
  g.lineStyle(1.3, RED.dark, 0.5);
  g.strokePoints(arcOf(x, y - 5, 12, 21, 1.8, 4.5, 10));
  g.strokePoints(arcOf(x + 3, y - 5, 14, 21, -1.35, -0.5, 6));
  form(g, [at(-15, 14), at(15, 14), at(13.5, 22), at(-13.5, 22)], RED, 2);
  g.lineStyle(1.7, GOLD.base, 1).lineBetween(x - 12, y + 18, x + 12, y + 18);
  // Eyes on them, brows up, cheeks full, lips out.
  for (const u of [-1, 12]) {
    const e = at(u, -7);
    g.fillStyle(INK, 1).fillEllipse(e.x, e.y, 7, 8.6);
    g.fillStyle(GOLD.dark, 1).fillEllipse(e.x + 0.9, e.y + 0.8, 4, 5);
    g.fillStyle(0xffffff, 1).fillCircle(e.x + 0.2, e.y + 0.2, 1.2);
    // Lids half down: she has done this before.
    g.fillStyle(PAPER.base, 1).fillRect(e.x - 4.4, e.y - 5.4, 9.2, 4.2);
    g.lineStyle(2, INK, 1).lineBetween(e.x - 5, e.y - 1.4, e.x + 5, e.y - 1.8);
    g.lineStyle(1.6, INK, 1).strokePoints(
      arcOf(e.x + 0.4, e.y - 7, 3.8, 2.2, Math.PI + 0.4, Math.PI * 2 - 0.4, 5),
    );
  }
  g.fillStyle(0xff5f70, 0.65).fillEllipse(x - 5, y + 1.6, 8, 4.8);
  g.fillStyle(0xff5f70, 0.65).fillEllipse(x + 16, y + 1.6, 6.4, 4.8);
  g.fillStyle(INK, 1).fillEllipse(x + 7.6, y + 4.4, 5, 5.4);
  g.fillStyle(0x8f2f2a, 1).fillEllipse(x + 7.8, y + 4.6, 2.4, 2.8);
}

export const lightsOut: KnockoutFinish = {
  length: 1.35,
  still: 0.75,
  reach: { w: 200, h: 116, feet: 0.88 },
  cues: [],
  /** Their own light goes out: a warm dark, softly. */
  dim: () => 0.72,
  full(behind, front, _t, _rich, body = USUAL) {
    const x = body.x,
      lx = x - body.r - 30,
      ly = -48;
    lumiwick(front, lx, ly);
    // Her breath, from her lips to them.
    for (const [v, w, len] of [
      [-6, 0.55, 21],
      [0, 0.9, 28],
      [7, 0.55, 22],
    ])
      front.fillStyle(0xffffff, 0.95).fillPoints(
        band(
          smoothLine(
            [
              { x: lx + 23, y: ly + 5 + v * 0.45 },
              { x: lx + 23 + len * 0.5, y: ly + 4 + v },
              { x: lx + 23 + len, y: ly + 7 + v * 1.3 },
            ],
            6,
          ),
          (k) => 5.4 * w * Math.sin(Math.PI * (0.12 + 0.86 * k)),
        ),
        true,
      );
    // Where their light was: one ember, and the smoke that rises off it.
    const up = body.edge[38] * 0.52,
      wick = { x: x + up * 0.3, y: Math.max(-74, body.y - up) },
      puff = { x: x + body.r + 23, y: -66 };
    const smoke = smoothLine(
      [
        wick,
        { x: wick.x - 5, y: wick.y - 8 },
        { x: wick.x + 4, y: Math.max(-89, wick.y - 17) },
        { x: wick.x + 17, y: Math.max(-87, wick.y - 15) },
        { x: (wick.x + puff.x) / 2 + 9, y: -73 },
        { x: puff.x - 6, y: puff.y + 3 },
      ],
      8,
    );
    // Thin at the wick and soft at its edges: smoke, not a pipe.
    for (const [w, color, a] of [
      [1.5, SMOKE.ink, 0.22],
      [1.25, SMOKE.ink, 0.3],
      [1, SMOKE.dark, 0.95],
      [0.55, SMOKE.light, 0.9],
    ] as const)
      front.fillStyle(color, a).fillPoints(
        band(smoke, (k) => (1.6 + 9.5 * k ** 1.4) * w),
        true,
      );
    front.fillStyle(0xff7a2e, 0.35).fillCircle(wick.x, wick.y, 6);
    front.fillStyle(INK, 1).fillCircle(wick.x, wick.y, 3.6);
    front.fillStyle(0xffa347, 1).fillCircle(wick.x, wick.y, 2.3);
    // It has curled into her own smug face.
    const balls: Ball[] = [
      [-14, 4, 10],
      [-9, -8, 10.5],
      [5, -11, 11],
      [15, -1, 10.5],
      [9, 10, 10],
      [-5, 11, 10],
      [0, 0, 14],
    ];
    cloud(
      front,
      balls.map(([u, v, r]) => [puff.x + u, puff.y + v, r]),
      SMOKE,
      1,
      2,
    );
    const { x: px, y: py } = puff;
    front.fillStyle(SMOKE.base, 1).fillEllipse(px, py + 1, 32, 22);
    front.lineStyle(2.3, SMOKE.ink, 1);
    for (const u of [-7.5, 7.5]) {
      front.strokePoints(
        arcOf(px + u, py - 4.6, 4.4, 3.6, 0.05, Math.PI - 0.05, 7),
      );
      front.lineBetween(px + u - 5.2, py - 4.4, px + u + 5.2, py - 4.4);
    }
    front.strokePoints(
      smoothLine(
        [
          { x: px - 8, y: py + 5 },
          { x: px - 1, y: py + 8.6 },
          { x: px + 7, y: py + 6 },
          { x: px + 11, y: py + 0.6 },
        ],
        5,
      ),
    );
    front.fillStyle(0xf3a0a6, 0.75).fillEllipse(px - 13, py + 2.4, 6.4, 3.6);
    front.fillStyle(0xf3a0a6, 0.75).fillEllipse(px + 15, py + 3, 5.4, 3.4);
  },
  groundLength: 1.1,
  ground() {},
  groundCues: [],
};
