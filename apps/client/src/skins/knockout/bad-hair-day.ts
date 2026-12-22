/* The Storm Twins' knockout finish: Bad Hair Day (the key moment, for approval). */

import { hash } from "../fx-timing";
import { USUAL, type G, type KnockoutFinish, type Pt } from "./finish";
import { arcOf, smoothLine } from "./shapes";

const INK = 0x232a55;
const PLUS = { body: 0xffc93f, light: 0xffefa6, dark: 0xd9912a };
const MINUS = { body: 0x55b8ff, light: 0xc8efff, dark: 0x2f78d0 };

/** A twin: a little jelly with its sign over it. */
function twin(g: G, x: number, y: number, c: typeof PLUS, plus: boolean) {
  for (let i = 0; i < 4; i++) {
    const u = (i - 1.5) * 8,
      leg = smoothLine(
        [
          { x: x + u, y: y + 3 },
          { x: x + u * 1.2 + 3, y: y + 11 },
          { x: x + u * 1.35 - 3, y: y + 18 },
          { x: x + u * 1.5 + 2, y: y + 24 },
        ],
        5,
      );
    g.lineStyle(6.4, INK, 1).strokePoints(leg);
    g.lineStyle(3.2, i % 2 ? c.body : c.light, 1).strokePoints(leg);
  }
  const bell = [
    ...arcOf(x, y, 20, 21, Math.PI, Math.PI * 2, 16),
    { x: x + 20, y: y + 5 },
    { x: x + 10, y: y + 2 },
    { x: x + 3, y: y + 6 },
    { x: x - 5, y: y + 2 },
    { x: x - 13, y: y + 6 },
    { x: x - 20, y: y + 4 },
  ];
  g.fillStyle(c.body, 1).fillPoints(bell, true);
  g.fillStyle(c.light, 0.8).fillEllipse(x - 5, y - 12, 18, 9);
  g.lineStyle(2.6, INK, 1).strokePoints(bell, true, true);
  g.lineStyle(2.6, INK, 1);
  for (const side of [-1, 1])
    if (plus)
      g.strokePoints(
        arcOf(x + side * 7, y - 3, 3.4, 3.4, Math.PI, Math.PI * 2, 6),
      );
    else
      g.lineBetween(
        x + side * 7 - 3.6,
        y - 4 - side * 1.4 * side,
        x + side * 7 + 3.6,
        y - 4,
      );
  g.strokePoints(
    plus
      ? arcOf(x, y - 1, 4, 3.6, 0.2, Math.PI - 0.2, 6)
      : [
          { x: x - 3, y: y + 1.4 },
          { x: x + 3, y: y + 0.4 },
        ],
  );
  // Its sign, over its head.
  const sy = y - 33;
  for (const [w, color] of [
    [9, INK],
    [4.8, c.light],
  ] as const) {
    g.lineStyle(w, color, 1);
    const n = 8 + (w > 5 ? 2 : 0);
    g.lineBetween(x - n, sy, x + n, sy);
    if (plus) g.lineBetween(x, sy - n, x, sy + n);
  }
}

/** A bolt from a to b. */
function bolt(g: G, a: Pt, b: Pt, color: number, seed: number) {
  const pts: Pt[] = [a];
  for (let i = 1; i < 10; i++) {
    const k = i / 10,
      off = (i % 2 ? 1 : -1) * (1.5 + hash(seed + i) * 7);
    pts.push({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k + off });
  }
  pts.push(b);
  g.lineStyle(5, INK, 0.85).strokePoints(pts);
  g.lineStyle(2.4, color, 1).strokePoints(pts);
}

export const badHairDay: KnockoutFinish = {
  length: 1.35,
  still: 0.6,
  reach: { w: 190, h: 140, feet: 0.86 },
  cues: [],
  full(behind, front, _t, _rich, body = USUAL) {
    const x = body.x,
      y = body.y,
      R = body.r;
    // Every hair on end: tapered locks standing out all round them, their
    // tips crackling gold and blue.
    const locks = 15;
    for (const pass of [0, 1, 2])
      for (let i = 0; i < locks; i++) {
        const w = Math.PI * (0.98 + (1.04 * i) / (locks - 1)),
          far = R * (i % 2 ? 1.62 : 1.38) + hash(i) * 6,
          kink = (i % 2 ? 1 : -1) * 0.07,
          at = (r: number, turn: number): Pt => ({
            x: x + Math.cos(w + turn) * r,
            y: y + 6 + Math.sin(w + turn) * r,
          });
        const lock = (from: number, half: number): Pt[] => [
          at(from, -half),
          at((from + far) * 0.52, kink - half * 0.55),
          at(far, 0),
          at((from + far) * 0.52, kink + half * 0.55),
          at(from, half),
        ];
        if (pass === 0)
          behind
            .lineStyle(5.2, INK, 1)
            .strokePoints(lock(R * 0.86, 0.12), true, true);
        else if (pass === 1)
          behind
            .fillStyle(i % 2 ? PLUS.body : MINUS.body, 1)
            .fillPoints(lock(R * 0.86, 0.12), true);
        else
          behind
            .fillStyle(i % 2 ? PLUS.light : MINUS.light, 1)
            .fillPoints(lock(R * 0.92, 0.045), true);
      }
    // The two of them, pleased with it, a bolt between.
    const lx = x - R - 36,
      rx = x + R + 36;
    bolt(front, { x: lx + 18, y: 1 }, { x: rx - 18, y: 1 }, PLUS.light, 3);
    twin(front, lx, -26, PLUS, true);
    twin(front, rx, -26, MINUS, false);
  },
  groundLength: 1.1,
  ground() {},
  groundCues: [],
};
