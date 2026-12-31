import { easeOut, hash, leave, mix, pop, span } from "../fx-timing";
import { aboveFloor, faded } from "../signature/pens";
import {
  curveAt,
  disc,
  roundOff,
  solidShape,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";

/**
 * The carp of the water puppets (water-pavilion.ts), the one that leaps to
 * become a dragon: red lacquer and gold leaf, out of a pool of its own in one
 * high arc and back in.
 */
const INK = 0x4a1408;
const BODY = { base: 0xf2622e, lit: 0xffb45a, belly: 0xffe9bd };
const FIN = { base: 0xffc53a, ink: 0x6a3606 };
const WATER = { deep: 0x1c5a58, base: 0x2f8f86, lit: 0x9fe8d4, foam: 0xeafff8 };
/** Where its pool is, on the right, and how long it is in the air. */
const POOL = { x: 112, y: -5 },
  AIR = 0.72;
/** Its leap: out near the pavilion, over, and in at the far side. */
const LEAP: Pt[] = [
  { x: 95, y: 32 },
  { x: 97, y: -20 },
  { x: 105, y: -66 },
  { x: 116, y: -66 },
  { x: 123, y: -20 },
  { x: 125, y: 32 },
];
/** How big it is. */
const SIZE = 0.92;
function pool(g: G, s: Stage, way: number, t: number, from: number) {
  const grown =
    pop(span(t, from - 0.24, from)) * leave(t, from + 0.98, from + 1.24);
  if (grown <= 0) return;
  const c = s.at({ x: way * POOL.x, y: POOL.y });
  g.fillStyle(WATER.deep, 0.95).fillEllipse(
    c.x,
    c.y,
    60 * grown * s.u,
    15 * grown * s.u,
    26,
  );
  g.fillStyle(WATER.base).fillEllipse(
    c.x,
    c.y,
    57 * grown * s.u,
    12.6 * grown * s.u,
    26,
  );
}

/** Drops thrown up where it breaks the water at `x`, and a ring there. */
function splash(
  g: G,
  s: Stage,
  x: number,
  t: number,
  at: number,
  plain: boolean,
) {
  const k = span(t, at, at + 0.46);
  if (k <= 0 || k >= 1) return;
  const o = s.at({ x, y: POOL.y }),
    pen = faded(g, Math.min(1, (1 - k) * 2.4));
  pen.lineStyle(1.5 * s.u, WATER.lit).strokePoints(
    Array.from({ length: 19 }, (_, i) => ({
      x: o.x + Math.cos((i / 18) * 2 * Math.PI) * mix(4, 13, k) * s.u,
      y: o.y + Math.sin((i / 18) * 2 * Math.PI) * mix(1.4, 4.4, k) * s.u,
    })),
  );
  const n = plain ? 4 : 9;
  for (let i = 0; i < n; i++) {
    const side = hash(i * 3 + at) * 2 - 1,
      own = Math.min(1, k * mix(1, 1.5, hash(i + 7))),
      high = mix(9, 40, hash(i * 5 + 2)),
      p = s.at({
        x: x + side * 17 * easeOut(own),
        y: POOL.y - high * 4 * own * (1 - own),
      }),
      r = mix(3.8, 1.2, own) * mix(0.55, 1.1, hash(i + 4)) * s.u;
    if (own >= 1) continue;
    disc(pen.fillStyle(WATER.deep), p.x, p.y, r + 0.9 * s.u);
    disc(pen.fillStyle(i % 2 ? WATER.lit : WATER.foam), p.x, p.y, r);
  }
}

/** The puppet, carved in one piece, its nose to +x and bent as it leaps:
 *  `at` puts a point of it on the screen. */
function fish(
  g: G,
  u: number,
  at: (x: number, y: number) => Pt,
  plain: boolean,
) {
  const p = (pts: number[][]) => pts.map(([x, y]) => at(x, y)),
    round = (pts: number[][]) => roundOff(p(pts), plain ? 2 : 4),
    fin = (pts: number[][], ribs: number[][][]) => {
      solidShape(g, p(pts), FIN.base, FIN.ink, 1.4 * u);
      if (!plain)
        for (const rib of ribs)
          g.lineStyle(1 * u, FIN.ink, 0.7).strokePoints(p(rib));
    };
  // A forked tail, the back fin and one under it.
  fin(
    [
      [-15, -2],
      [-24, -13],
      [-34, -15],
      [-29, -5],
      [-27, 0],
      [-30, 6],
      [-35, 15],
      [-24, 13],
      [-15, 3],
    ],
    [
      [
        [-18, -2],
        [-29, -11],
      ],
      [
        [-18, 2],
        [-29, 11],
      ],
    ],
  );
  fin(
    [
      [11, -8],
      [5, -18],
      [-6, -17],
      [-13, -12],
      [-13, -4],
    ],
    [
      [
        [5, -9],
        [1, -16],
      ],
      [
        [-3, -8],
        [-6, -15],
      ],
    ],
  );
  fin(
    [
      [-3, 7],
      [-10, 15],
      [-14, 13],
      [-11, 5],
    ],
    [],
  );
  const body = [
    [25, 1],
    [20, -6],
    [9, -10],
    [-4, -9],
    [-14, -4.6],
    [-19, -2.4],
    [-19, 2.6],
    [-12, 5.6],
    [0, 9],
    [12, 9],
    [21, 6],
  ];
  solidShape(g, round(body), BODY.base, INK, 1.8 * u);
  g.fillStyle(BODY.belly).fillPoints(
    round([
      [22, 4],
      [11, 4.6],
      [-2, 4.6],
      [-15, 2],
      [-12, 4.6],
      [0, 7.8],
      [12, 7.8],
    ]),
    true,
  );
  g.fillStyle(BODY.lit).fillPoints(
    round([
      [17, -6],
      [8, -8.6],
      [-4, -7.6],
      [-13, -3.8],
      [-4, -5],
      [8, -6],
    ]),
    true,
  );
  // Gold scales, row over row.
  if (!plain)
    for (const [x, y] of [
      [4, -3],
      [-2, -3],
      [-8, -2.4],
      [1, 1.4],
      [-5, 1.4],
      [-11, 1],
    ])
      g.lineStyle(1.5 * u, FIN.base).strokePoints(
        p([
          [x + 1.6, y - 2.4],
          [x - 1.8, y],
          [x + 1.6, y + 2.4],
        ]),
      );
  // The gill, a side fin, the eye, and the whiskers of a dragon to be.
  g.lineStyle(1.6 * u, INK).strokePoints(
    p([
      [11, -7.6],
      [7.6, -1],
      [10.4, 6],
    ]),
  );
  fin(
    [
      [7, 2],
      [-3, 10],
      [-6, 6],
      [-1, 1],
    ],
    [],
  );
  const eye = at(15.6, -2.4);
  disc(g.fillStyle(INK), eye.x, eye.y, 4 * u);
  disc(g.fillStyle(0xffffff), eye.x, eye.y, 3.1 * u);
  disc(g.fillStyle(0x1c0d08), eye.x, eye.y, 1.8 * u);
  g.lineStyle(1.7 * u, INK).strokePoints(
    p([
      [23, 4],
      [25, 9],
      [21, 13],
    ]),
  );
}

/** The carp on side `way` leaps at `from`; its own water is there first. */
export function drawCarp(
  g: G,
  s: Stage,
  way: number,
  t: number,
  from: number,
  plain: boolean,
) {
  pool(g, s, way, t, from);
  const k = span(t, from, from + AIR);
  if (k > 0 && k < 1) {
    const c = curveAt(LEAP, k),
      a = curveAt(LEAP, k - 0.04),
      b = curveAt(LEAP, k + 0.04),
      l = Math.hypot(b.x - a.x, b.y - a.y) || 1,
      cos = (b.x - a.x) / l,
      sin = (b.y - a.y) / l,
      at = (x: number, y: number) => {
        // Bent along its leap, head and tail below its back.
        const dx = x * SIZE,
          dy = (y + 0.009 * x * x) * SIZE;
        return s.at({
          x: way * (c.x + dx * cos - dy * sin),
          y: c.y + dx * sin + dy * cos,
        });
      },
      water = s.at({ x: 0, y: POOL.y }).y;
    // Cut off at the water, where it comes out and goes in.
    fish(aboveFloor(g, water), s.u * SIZE, at, plain);
  }
  splash(g, s, way * 97, t, from + 0.1, plain);
  splash(g, s, way * 124, t, from + AIR - 0.18, plain);
}
