import { mix } from "../fx-timing";
import {
  cutAt,
  floorShade,
  layerAt,
  line,
  nearness,
  passerSize,
  shape,
  spot,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";
import { bar } from "./critter";
import { bead } from "./round";
import { still } from "./still-part";
import { turning, type Band, type Sheet } from "./turning-part";

/**
 * Trailblazer (Rare, level 20): a trail runs round the fighter, pawprints on
 * it, between stakes hung with little flags on a rope.
 */
const PATH = {
  ink: 0x6d4a2a,
  grass: 0x7fb84e,
  shade: 0xcf9d62,
  base: 0xefcd92,
  print: 0xb27c45,
};
const WOOD = { ink: 0x5a3517, base: 0xb9763a, lit: 0xf0b877 };
const ROPE = 0xfff3d8;
/** The flags' colors, light and dark side. */
const FLAGS = [
  [0xffc53d, 0xe0941b],
  [0x35c4b5, 0x1f938c],
  [0xfff6e3, 0xd9c6a4],
  [0xff8a5c, 0xd95f3a],
] as const;
const FLAG_INK = 0x4a2f1c;

/** The trail, that passes by under the fighter's feet as it turns. */
function trail(finer: number): Sheet[] {
  const n = 28 * finer,
    round = (r: number, wave = 0): Pt[] =>
      line((a) => cutAt(a, r + wave * Math.sin(9 * a)), 0, TAU, n),
    /** A pawprint at angle `a`: a pad and three toes. */
    paw = (a: number, r: number): Band[] => {
      const middle = cutAt(a, r),
        spotAt = (u: number, v: number, size: number, steps: number): Band => {
          // `u` along the trail, `v` across it.
          const c = {
              x: middle.x - Math.sin(a) * u + Math.cos(a) * v,
              y: middle.y + Math.cos(a) * u + Math.sin(a) * v,
            },
            edge = (side: number) =>
              line(
                (b) => ({
                  x: c.x + Math.cos(b) * size,
                  y: c.y + Math.sin(b) * size * side,
                }),
                0,
                Math.PI,
                steps * finer,
              );
          return [edge(1), edge(-1)];
        };
      return [
        spotAt(0, 0, 3, 3),
        ...[-1, 0, 1].map((v) =>
          spotAt(3.6 - 0.7 * Math.abs(v), v * 2.9, 1.5, 2),
        ),
      ];
    };
  return [
    {
      h: 0,
      color: PATH.ink,
      bands: [
        [round(61.4, 1.2), round(59.6, 1.2)],
        [round(38.8, -1), round(37, -1)],
      ],
    },
    {
      h: 0.6,
      color: PATH.grass,
      bands: [
        [round(60, 1.2), round(55.8, 0.8)],
        [round(42.2, -0.6), round(38.4, -1)],
      ],
    },
    {
      h: 0.6,
      color: PATH.base,
      bands: [[round(56.4, 0.8), round(41.6, -0.6)]],
    },
    {
      h: 0.6,
      color: PATH.print,
      bands: Array.from({ length: 10 }, (_, i) =>
        paw((i / 10) * TAU, i % 2 ? 52.4 : 45.6),
      ).flat(),
    },
  ];
}
const path = turning(trail(1), trail(2));

/** The stakes, and how high the rope hangs on them: low in front. */
const STAKES = 8,
  R = 62;
const stakeAt = (i: number) => ((i + 0.5) / STAKES) * TAU;
const tall = (s: AuraStage, a: number) =>
  mix(23, 9.5 * passerSize(s), (nearness(a) + 1) / 2);
const stake = (g: G, s: AuraStage, a: number) => {
  const foot = spot(s, a, R),
    top = spot(s, a, R, tall(s, a) + 3);
  bar(g, foot, top, [2.9, 2.9], WOOD.ink, 1.2);
  bar(g, foot, top, [1.8, 1.8], WOOD.base);
  bar(
    g,
    { x: foot.x - 0.8, y: foot.y },
    { x: top.x - 0.8, y: top.y },
    [0.5, 0.5],
    WOOD.lit,
  );
  bead(g, top, 2.9, WOOD.ink, { high: 1.9 });
  bead(g, top, 1.9, WOOD.lit, { high: 1.1 });
};
const stakes = [false, true].map((near) =>
  still((g, s) => {
    for (let i = 0; i < STAKES; i++)
      if (nearness(stakeAt(i)) > 0 === near) stake(g, s, stakeAt(i));
  }),
);

/** Flags between two stakes. */
const EACH = 2;
/** The rope from stake `i` to the next, with its flags. */
function span(s: AuraStage, i: number) {
  const a = stakeAt(i),
    b = stakeAt(i + 1),
    g = layerAt(s, (a + b) / 2),
    [from, to] = [a, b].map((c) => spot(s, c, R, tall(s, c))),
    high = (tall(s, a) + tall(s, b)) / 2,
    on = (k: number): Pt => ({
      x: mix(from.x, to.x, k),
      y: mix(from.y, to.y, k) + high * 0.5 * k * (1 - k),
    }),
    rope = line(on, 0, 1, 4);
  for (const n of [1, 2, 3, 4])
    bar(g, rope[n - 1], rope[n], [1.3, 1.3], WOOD.ink);
  for (let n = 0; n < EACH; n++) {
    const k = (n + 0.5) / EACH,
      [p, q] = [on(k - 0.17), on(k + 0.17)],
      // Each stirs in its own time.
      blow = swing(s, 2100, i * 0.21 + n * 0.4),
      tip = {
        x: (p.x + q.x) / 2 + blow * high * 0.12,
        y: (p.y + q.y) / 2 + high * 0.6,
      },
      [light, dark] = FLAGS[(i * EACH + n) % FLAGS.length],
      grown = (c: Pt, by: number): Pt => ({ x: c.x + by, y: c.y - 0.6 });
    shape(
      g,
      [
        grown(p, p.x < q.x ? -1.4 : 1.4),
        grown(q, p.x < q.x ? 1.4 : -1.4),
        { x: tip.x, y: tip.y + 2.2 },
      ],
      FLAG_INK,
    );
    const fold = { x: mix(p.x, q.x, 0.55), y: mix(p.y, q.y, 0.55) };
    shape(g, [p, fold, tip], light);
    shape(g, [fold, q, tip], dark);
  }
  for (const n of [1, 2, 3, 4]) bar(g, rope[n - 1], rope[n], [0.6, 0.6], ROPE);
}

export function drawTrailblazer(s: AuraStage) {
  floorShade(s, 60, 0.3);
  path(s.back, s, turnAt(s));
  // The far side first.
  const order = Array.from({ length: STAKES }, (_, i) => i).sort(
    (p, q) =>
      nearness((stakeAt(p) + stakeAt(p + 1)) / 2) -
      nearness((stakeAt(q) + stakeAt(q + 1)) / 2),
  );
  stakes[0](s.back, s);
  for (const i of order) span(s, i);
  stakes[1](s.front, s);
}
