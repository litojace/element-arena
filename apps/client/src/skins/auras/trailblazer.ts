import { mix } from "../fx-timing";
import {
  cutAt,
  floorShade,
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
  const n = 24 * finer,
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
    { h: 0, color: PATH.ink, bands: [[round(61.4, 1.2), round(58.8, 1.2)]] },
    {
      h: 0.6,
      color: PATH.grass,
      bands: [
        [round(60, 1.2), round(56, 0.8)],
        [round(43, -0.6), round(40.4, -1)],
      ],
    },
    {
      h: 0.6,
      color: PATH.base,
      bands: [[round(56.2, 0.8), round(42.8, -0.6)]],
    },
    {
      h: 0.6,
      color: PATH.print,
      bands: Array.from({ length: 8 }, (_, i) =>
        paw((i / 8) * TAU, i % 2 ? 52.4 : 46.6),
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

/** The rope from stake `i` to the next, in its own plane: where it is, `k` of
 *  the way along, and how high it hangs. It never moves. */
function ropeAt(s: AuraStage, i: number) {
  const ends = [stakeAt(i), stakeAt(i + 1)],
    [from, to] = ends.map((a) => spot(s, a, R, tall(s, a))),
    high = (tall(s, ends[0]) + tall(s, ends[1])) / 2;
  return {
    high,
    at: (k: number): Pt => ({
      x: mix(from.x, to.x, k),
      y: mix(from.y, to.y, k) + high * 0.5 * k * (1 - k),
    }),
  };
}
const rope = (g: G, s: AuraStage, i: number) => {
  const at = line(ropeAt(s, i).at, 0, 1, 4);
  for (const [wide, color] of [
    [1.3, WOOD.ink],
    [0.7, ROPE],
  ])
    for (let n = 1; n < at.length; n++)
      bar(g, at[n - 1], at[n], [wide, wide], color);
};
/** Whether the rope from stake `i` is in front of the fighter. */
const inFront = (i: number) => nearness(stakeAt(i + 0.5)) > 0.01;
const [behind, before] = [false, true].map((near) =>
  still((g, s) => {
    for (let i = 0; i < STAKES; i++) if (inFront(i) === near) rope(g, s, i);
    for (let i = 0; i < STAKES; i++)
      if (nearness(stakeAt(i)) > 0 === near) stake(g, s, stakeAt(i));
  }),
);

/** A flag: where it hangs from the rope, and how high that is. */
interface Flag {
  near: boolean;
  p: Pt;
  q: Pt;
  high: number;
  colors: (typeof FLAGS)[number];
}
/** Flags between two stakes. */
const EACH = 2;
/** The flags on a floor as flat as this one, worked out once. */
const hung = new Map<number, Flag[]>();
function flagsOn(s: AuraStage) {
  let flags = hung.get(s.flat);
  if (!flags) {
    const from = { ...s, x: 0, y: 0 };
    flags = Array.from({ length: STAKES * EACH }, (_, n): Flag => {
      const i = Math.floor(n / EACH),
        k = ((n % EACH) + 0.5) / EACH,
        { high, at } = ropeAt(from, i),
        [p, q] = [at(k - 0.17), at(k + 0.17)].sort((c, d) => c.x - d.x);
      return { near: inFront(i), p, q, high, colors: FLAGS[n % FLAGS.length] };
      // At the sides a flag is seen from its edge.
    }).filter(({ p, q }) => q.x - p.x > 3);
    hung.set(s.flat, flags);
  }
  return flags;
}
/** Flag `n`, stirring in its own time. */
function flag(g: G, s: AuraStage, { p, q, high, colors }: Flag, n: number) {
  const at = (x: number, y: number): Pt => ({ x: s.x + x, y: s.y + y }),
    tip = [
      (p.x + q.x) / 2 + swing(s, 2100, n * 0.27) * high * 0.12,
      (p.y + q.y) / 2 + high * 0.6,
    ] as const,
    fold = at(mix(p.x, q.x, 0.55), mix(p.y, q.y, 0.55)),
    end = at(...tip);
  shape(
    g,
    [
      at(p.x - 1.4, p.y - 0.4),
      at(q.x + 1.4, q.y - 0.4),
      at(tip[0], tip[1] + 2.2),
    ],
    FLAG_INK,
  );
  shape(g, [at(p.x, p.y), fold, end], colors[0]);
  shape(g, [fold, at(q.x, q.y), end], colors[1]);
}

export function drawTrailblazer(s: AuraStage) {
  floorShade(s, 60, 0.3);
  path(s.back, s, turnAt(s));
  for (const [n, one] of flagsOn(s).entries())
    flag(one.near ? s.front : s.back, s, one, n);
  behind(s.back, s);
  before(s.front, s);
}
