import {
  cutAt,
  floorShade,
  LEAST_FLAT,
  line,
  nearness,
  shape,
  spot,
  strip,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";
import { bar, mark, ride } from "./critter";
import { plumpStar } from "./plump-star";
import { posed } from "./posed";
import { corners } from "./round";
import { slab, solidFaces, solidInk, standAt, type Corner3 } from "./solid";
import { still } from "./still-part";
import { turning, type Sheet } from "./turning-part";

/**
 * Aurora Trails (Epic, a season's): two little stars sled round a snowy trail
 * between the pines, each on its own sled and across the ring from the other,
 * so one is always in sight. Their scarves in the northern lights' colors fly
 * out behind.
 */
const SNOW = {
  ink: 0x4a6a94,
  shade: 0xa9c8e8,
  base: 0xecf6ff,
  groove: 0xb7d0ea,
};
const PINE = { ink: 0x17443f, dark: 0x2b7a68, base: 0x43a586, snow: 0xf4fbff };
const TRUNK = 0x5b2f1c;
/** The sleds' blue paint: the gold stars stand out on it. */
const PAINT = {
  ink: 0x1c3a63,
  shade: 0x2f74b5,
  base: 0x4b9ee2,
  lit: 0xa9dbff,
};
const STAR = { ink: 0x8a5418, shade: 0xffc04a, base: 0xffe68c, lit: 0xfffbe6 };
const SCARF = [0x3fd6a8, 0x8f7bea];
const FACE = 0x4a2a12;
/** The trail's middle line. */
const R = 49;

/** The trail: packed snow with its edges drifted up, and the sleds' tracks if
 *  they are drawn. */
function snow(finer: number, tracks: boolean): Sheet[] {
  const n = 24 * finer,
    round = (r: number, wave: number, turns = 7): Pt[] =>
      line((a) => cutAt(a, r + wave * Math.sin(turns * a)), 0, TAU, n);
  const packed: Sheet = {
      h: 1.5,
      color: SNOW.base,
      bands: [[round(60, 1.5), round(38.5, 1.2, 6)]],
    },
    grooves: Sheet = {
      h: 1.5,
      color: SNOW.groove,
      bands: [R + 4.6, R - 4.6].map(
        (r) => [round(r + 0.9, 0), round(r - 0.9, 0)] as const,
      ),
    };
  return tracks ? [packed, grooves] : [packed];
}
const trail = turning(snow(1, true), snow(2, true)),
  /** What Low draws. */
  plainTrail = turning(snow(1, false), snow(2, false));
const bank = still((g, s) => {
  floorShade(s, 60, 0.36);
  const n = corners(g, 24),
    ring = (r: number, h: number) => line((a) => spot(s, a, r, h), 0, TAU, n),
    // Its shaded side shows only in front: behind, the snow hides it.
    side = (r: number, h: number) =>
      line((a) => spot(s, a, r, h), -0.3, Math.PI + 0.3, Math.ceil(n * 0.6));
  strip(g, ring(62, -1), ring(58, 0), SNOW.ink);
  strip(g, side(60.6, 0.4), side(57, 1.5), SNOW.shade);
  strip(g, ring(40, 1.5), ring(36.4, 0), SNOW.ink);
});

/** Pines behind the trail: where, and how high. */
const PINES = [
  [212, 21],
  [233, 15],
  [306, 17],
  [327, 23],
] as const;
const pines = still((g, s) => {
  for (const [deg, high] of [...PINES].sort(
    ([p], [q]) => nearness((p / 180) * Math.PI) - nearness((q / 180) * Math.PI),
  )) {
    const foot = spot(s, (deg / 180) * Math.PI, 61, 0),
      at = (x: number, up: number): Pt => ({ x: foot.x + x, y: foot.y - up }),
      wide = high * 0.36;
    bar(g, at(0, -1), at(0, high * 0.3), [2.6, 2.6], TRUNK);
    for (const [low, top, w] of [
      [0.16, 0.7, 1],
      [0.46, 1, 0.72],
    ]) {
      const [l, t, x] = [low * high, top * high, w * wide];
      shape(
        g,
        [at(-x - 1.8, l - 1.1), at(0, t + 2.4), at(x + 1.8, l - 1.1)],
        PINE.ink,
      );
      shape(g, [at(-x, l), at(0, t), at(x * 0.2, l)], PINE.base);
      shape(g, [at(x * 0.2, l), at(0, t), at(x, l)], PINE.dark);
      // Snow on its left bough.
      shape(
        g,
        [
          at(-x * 0.5, l + (t - l) * 0.5),
          at(0, t),
          at(x * 0.16, l + (t - l) * 0.62),
        ],
        PINE.snow,
      );
    }
  }
});

/** A sled, `u` the way it goes, its runners on the snow. */
const SEAT = slab(
    [
      [-9.4, 3],
      [8.4, 3],
      [8.4, 6],
      [-9.4, 6],
    ],
    6,
  ),
  /** The runners, curled up in front. */
  RUNNERS = [-1, 1].map((side): [Corner3, Corner3, Corner3] => [
    [-11, side * 4.2, 1],
    [8, side * 4.2, 1],
    [11.4, side * 4.2, 4.6],
  ]),
  /** Where its star sits. */
  RIDER: Corner3 = [-1, 0, 13.4];
const sled = posed((g, s, a, k) => {
  const on = standAt(s, a, k, { short: 0.56, wide: 1.1 });
  for (const [wide, past, color] of [
    [3.2, 1.3, PAINT.ink],
    [1.3, 0.3, STAR.shade],
  ])
    for (const [[back, side, low], bend, tip] of RUNNERS) {
      const w = [wide * k, wide * k] as const;
      bar(g, on.at([back - past, side, low]), on.at(bend), w, color, past * k);
      bar(g, on.at(bend), on.at(tip), w, color, past * k);
    }
  solidInk(g, on, SEAT, PAINT.ink, 1.4 * k);
  solidFaces(g, on, SEAT, PAINT);
  // It faces the camera a little.
  const p = on.at(RIDER),
    seen = 0.8 + Math.cos(a),
    way = -Math.sin(a) * 1.6;
  plumpStar(g, p, 8 * k, STAR);
  for (const side of [-1, 1])
    mark(
      g,
      { x: p.x + (way + side * 2) * k, y: p.y + 0.6 * k },
      1 * k,
      FACE,
      seen,
      1.35 * k,
    );
});
/** The scarf that flies from the neck of the rider at `from`, `a` where round
 *  the ring that is. */
function scarf(g: G, s: AuraStage, from: Pt, a: number, k: number) {
  const STEPS = 4,
    at = (n: number, side: number): Pt => {
      const t = n / STEPS,
        wave = swing(s, 1500, -t * 0.9) * 2.4 * t,
        b = a - 0.08 - t * 0.42,
        up = (11 + wave + 2.5 * t) * k,
        // It lies flat on the air, so its width shows from every side.
        across = side * 2.7 * k * (1 - 0.35 * t);
      return {
        x: from.x + (Math.cos(b) - Math.cos(a)) * R + across * Math.cos(b),
        y:
          from.y +
          (Math.sin(b) - Math.sin(a)) * R * LEAST_FLAT -
          up +
          across * Math.sin(b),
      };
    },
    edge = (side: number) =>
      Array.from({ length: STEPS + 1 }, (_, n) => at(n, side));
  strip(g, edge(-1.45), edge(1.45), PINE.ink);
  strip(g, edge(-1), edge(0.05), SCARF[0]);
  strip(g, edge(0), edge(1), SCARF[1]);
}

export function drawSeasonAurora(s: AuraStage) {
  const turn = turnAt(s);
  pines(s.back, s);
  bank(s.back, s);
  (s.lavish ? trail : plainTrail)(s.back, s, turn);
  // The one farther back first.
  const riders = [turn + 1.1, turn + 1.1 + Math.PI];
  for (const a of riders.sort((p, q) => nearness(p) - nearness(q))) {
    const { g, p, k } = ride(s, a, R, 1.5, [0.9, 1.12]);
    if (s.lavish) scarf(g, s, p, a, k);
    sled(g, s, p, a, k);
  }
}
