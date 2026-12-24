import { hash, mix } from "../fx-timing";
import { faded } from "./pens";
import {
  disc,
  limb,
  roundOff,
  solidShape,
  type G,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * The Storm Twins, Fizz (gold) and Crackle (ice blue): the little
 * thunder-jellies of the feat Twin Spark and of the Lightning-strike
 * entrance. Each effect moves them its own way; only the two are shared.
 */
/** One of the twins: its colours, and the side it keeps to. */
export interface Kin {
  ink: number;
  shade: number;
  base: number;
  lit: number;
  way: -1 | 1;
}
export const SUN: Kin = {
  ink: 0x6b3d0c,
  shade: 0xe6962a,
  base: 0xffc94d,
  lit: 0xfff0ae,
  way: -1,
};
export const ICE: Kin = {
  ink: 0x17386e,
  shade: 0x3f8fe0,
  base: 0x74c8ff,
  lit: 0xdaf5ff,
  way: 1,
};
/** Its bell from the side, dome up, its hem in scallops. */
const DOME: Pt[] = (
  [
    [-21, 3],
    [-19, -9],
    [-11, -18],
    [0, -21],
    [11, -18],
    [19, -9],
    [21, 3],
  ] as const
).map(([x, y]) => ({ x, y }));

/** How a twin is at one moment. */
export interface Pose {
  at: Pt;
  size: number;
  lean: number;
  /** 0 to 1: squashed from the side, as by a bump. */
  hit: number;
  /** Eyes shut tight, laughing; else wide open. */
  laughs: boolean;
  /** How strongly it shows, 0 to 1. */
  shown: number;
  /** How far its light reaches round it, of the usual. */
  light?: number;
}

export function thunderJelly(
  canvas: G,
  s: Stage,
  o: Kin,
  pose: Pose,
  t: number,
  plain: boolean,
) {
  const { at: p, size, lean, hit, shown, light = 1 } = pose;
  if (shown <= 0.02) return;
  const g = faded(canvas, shown),
    swim = Math.sin(t * 7 + o.way),
    wide = (1 - 0.22 * hit + 0.04 * swim) * size,
    tall = (1 + 0.16 * hit - 0.05 * swim) * size,
    c = Math.cos(lean),
    n = Math.sin(lean),
    at = (q: Pt): Pt => {
      const x = q.x * wide,
        y = q.y * tall;
      return s.at({ x: p.x + x * c - y * n, y: p.y + x * n + y * c });
    },
    per = plain ? 2 : 4,
    shape = (l: readonly (readonly [number, number])[]) =>
      roundOff(
        l.map(([x, y]) => ({ x, y })),
        per,
      ).map(at);
  // Its light round it.
  const heart = at({ x: 0, y: -4 });
  g.fillStyle(o.base, 0.1);
  for (const r of plain ? [34] : [40, 34, 28])
    disc(g, heart.x, heart.y, r * light * size * s.u);
  // Arms: they trail behind the way it goes and curl at the ends.
  const arms = plain ? 3 : 5;
  for (let i = 0; i < arms; i++) {
    const v = (i / (arms - 1)) * 2 - 1,
      long = mix(24, 32, hash(i + 3 + o.way)),
      wave = (k: number) => 4.5 * Math.sin(t * 6 + i * 1.7 - k * 4),
      curl = v >= 0 ? 1 : -1,
      line = [
        { x: v * 14, y: 1 },
        { x: v * 15 + wave(0.3), y: long * 0.35 },
        { x: v * 19 + wave(0.6), y: long * 0.72 },
        { x: v * 22 + wave(0.8) + curl * 5, y: long * 0.98 },
        { x: v * 22 + wave(0.9) + curl * 11, y: long * 0.86 },
        { x: v * 22 + wave(0.9) + curl * 8, y: long * 0.68 },
      ],
      arm = (w: number) =>
        limb(line, (k) => mix(4.6, 1.4, k) * w, plain ? 8 : 14).map(at);
    solidShape(g, arm(1), i % 2 ? o.base : o.shade, o.ink, 1.6 * s.u);
    if (!plain) g.fillStyle(o.lit, 0.8).fillPoints(arm(0.36), true);
  }
  // The curl of light on top.
  const bun = shape([
    [-8, -18],
    [-10, -25],
    [-4, -31],
    [5, -31],
    [11, -27],
    [8, -23],
    [8, -17],
  ]);
  solidShape(g, bun, o.base, o.ink, 1.7 * s.u);
  g.fillStyle(o.lit).fillPoints(
    shape([
      [-6, -23],
      [-3, -28],
      [3, -28],
      [-1, -23],
    ]),
    true,
  );
  // The bell: dome over a scalloped hem.
  const dome = roundOff(DOME, per).slice(0, (DOME.length - 1) * per + 1),
    hem = Array.from({ length: plain ? 9 : 17 }, (_, i, l = plain ? 8 : 16) => {
      const x = 21 - (42 * i) / l;
      return { x, y: 3 + 4.6 * Math.abs(Math.sin((i / l) * Math.PI * 4)) };
    });
  solidShape(g, [...dome, ...hem].map(at), o.base, o.ink, 2 * s.u);
  g.fillStyle(o.shade).fillPoints(
    shape([
      [20, 3],
      [18, -8],
      [11, -16],
      [13, -7],
      [9, 2],
      [-4, 5],
      [8, 7],
    ]),
    true,
  );
  g.fillStyle(o.lit).fillPoints(
    shape([
      [-17, -4],
      [-15, -11],
      [-8, -17],
      [0, -18.5],
      [-7, -12],
      [-12, -5],
    ]),
    true,
  );
  face(g, s, o, at, pose.laughs, size);
}

/** Eyes wide and a small smile, or shut tight, laughing. */
function face(
  g: G,
  s: Stage,
  o: Kin,
  at: (p: Pt) => Pt,
  laughs: boolean,
  size: number,
) {
  const look = -o.way * 1.5,
    line = (l: [number, number][], w: number) =>
      g
        .lineStyle(w * s.u * size, o.ink)
        .strokePoints(l.map(([x, y]) => at({ x: x + look, y })));
  for (const x of [-7, 7]) {
    if (laughs) {
      line(
        [
          [x - 3.6, -3],
          [x, -6.6],
          [x + 3.6, -3],
        ],
        2.1,
      );
      continue;
    }
    const e = at({ x: x + look, y: -5 }),
      l = at({ x: x + look - 1, y: -6.4 });
    g.fillStyle(o.ink);
    disc(g, e.x, e.y, 3.3 * size * s.u);
    g.fillStyle(0xffffff);
    disc(g, l.x, l.y, 1.2 * size * s.u);
  }
  if (laughs) {
    const mouth = [
      [-3.6, -0.4],
      [3.6, -0.4],
      [2.2, 3.4],
      [-2.2, 3.4],
    ].map(([x, y]) => at({ x: x + look, y }));
    g.fillStyle(o.ink).fillPoints(roundOff(mouth, 3), true);
  } else
    line(
      [
        [-2.6, 0],
        [0, 1.4],
        [2.6, 0],
      ],
      1.6,
    );
  for (const x of [-12.5, 12.5]) {
    const c = at({ x: x + look * 0.6, y: -0.6 });
    g.fillStyle(0xff8fa6, 0.75).fillEllipse(
      c.x,
      c.y,
      6 * size * s.u,
      3.6 * size * s.u,
      10,
    );
  }
}
