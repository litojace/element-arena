import {
  cutAt,
  glint,
  line,
  passing,
  spot,
  spread,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type Pt,
} from "./aura-kit";
import {
  bar,
  faceOf,
  fillBalls,
  inkBalls,
  mark,
  ride,
  type Ball,
} from "./critter";
import { posed } from "./posed";
import { bead } from "./round";
import { standAt, type Corner3 } from "./solid";
import { turning, type Sheet } from "./turning-part";

/**
 * Nightmote (Legendary, Inkpurr's raid): three ink kittens paddle after one
 * another round a moat of spilled ink.
 */
const INK = 0x15142e;
/** The moat: deep ink with a pale rim, so it shows on a dark floor too. */
const MOAT = {
  rim: 0x8f9fe0,
  deep: 0x272a55,
  gloss: 0x4d5aa0,
  shine: 0xcdd8ff,
};
const FUR = { base: 0x5b61b8, lit: 0x9aa4f0, muzzle: 0xc9cfff };
const EYE = { gold: 0xffd65b, slit: 0x1a1633 };
const PINK = 0xff9fc0;
/** The moat's middle line, and where its wavy edges lie. */
const R = 50,
  EDGE = { in: 36, out: 62 };

const outer = (a: number, by = 0) =>
    EDGE.out + by + 2.2 * Math.sin(5 * a) + 1.3 * Math.sin(8 * a + 1),
  inner = (a: number, by = 0) => EDGE.in - by + 1.8 * Math.sin(6 * a + 2);
/** The ink, that turns as the kittens stir it. `finer` times as many steps. */
function pool(finer: number): Sheet[] {
  const n = 36 * finer,
    round = (r: (a: number) => number, from = 0, to = TAU, steps = n) =>
      line((a) => cutAt(a, r(a)), from, to, steps),
    // A streak of light on it, thin at both ends.
    streak = (from: number, long: number, r: number, wide: number) => {
      const w = (a: number) => wide * Math.sin(((a - from) / long) * Math.PI);
      return [
        round((a) => r + w(a), from, from + long, 8 * finer),
        round((a) => r - w(a), from, from + long, 8 * finer),
      ] as const;
    };
  return [
    {
      h: 0,
      color: MOAT.rim,
      bands: [
        [round((a) => outer(a, 1.4)), round((a) => outer(a, -0.3))],
        [round((a) => inner(a, -0.3)), round((a) => inner(a, 1.2))],
      ],
    },
    {
      h: 0,
      color: MOAT.deep,
      bands: [[round((a) => outer(a)), round((a) => inner(a))]],
    },
    {
      h: 0,
      color: MOAT.gloss,
      bands: [0.35, 2.4, 4.5].map((from) => streak(from, 1.25, 56, 1.7)),
    },
    {
      h: 0,
      color: MOAT.gloss,
      bands: [1.3, 3.5, 5.5].map((from) => streak(from, 0.9, 42.5, 1.3)),
    },
  ];
}
const moat = turning(pool(1), pool(2));

/** A kitten, afloat: `u` the way it swims, the ink's face at 0. */
const HEAD: Ball = {
    at: [7, 0, 9.4],
    r: 8.4,
    high: 7.6,
    tone: FUR.base,
    lit: FUR.lit,
    few: 12,
  },
  BACK: Ball = {
    at: [-6.5, 0, 3.4],
    r: 7.4,
    high: 5,
    tone: FUR.base,
    lit: FUR.lit,
  },
  PAWS = [-1, 1].map((side): Ball => ({
    at: [12.5, side * 5.4, 1.6],
    r: 2.7,
    high: 2.2,
    tone: FUR.lit,
    few: 8,
  }));
const TAIL: Corner3[] = [
  [-12, 0, 2.6],
  [-15.4, 0, 9.4],
  [-13.4, 0, 15.6],
];
/** Its ears, from its head's middle, in parts of its radius. */
const EARS = [-1, 1].map((side) => ({
  root: { x: side * 0.56, y: -0.5 },
  tip: { x: side * 0.86, y: -1.45 },
}));
const kitten = posed((g, s, a, k) => {
  const on = standAt(s, a, k, { short: 0.6, wide: 1 }),
    head = on.at(HEAD.at),
    r = HEAD.r * k,
    ears = (root: number, tip: number, color: number, past = 0) => {
      const on = (p: Pt): Pt => ({ x: head.x + p.x * r, y: head.y + p.y * r });
      for (const ear of EARS)
        bar(g, on(ear.root), on(ear.tip), [root * k, tip * k], color, past * k);
    },
    tail = (grow: number, color: number) => {
      const wide = (2 + grow) * k,
        [root, bend, tip] = TAIL.map(on.at);
      bar(g, root, bend, [wide, wide], color);
      bar(g, bend, tip, [wide, wide], color);
      bead(g, tip, wide, color);
    },
    body = [BACK, ...PAWS, HEAD];
  // The ink it parts.
  const water = on.at([1, 0, 0]);
  for (const [out, color] of [
    [17, MOAT.gloss],
    [14.6, MOAT.deep],
  ])
    bead(g, water, out * k, color, { few: 10, high: out * k * s.flat });
  tail(1.1, INK);
  ears(4.3, 1.1, INK, 1.2);
  inkBalls(g, on, k, body, INK);
  tail(0, FUR.base);
  ears(3.2, 0.4, FUR.base);
  fillBalls(g, on, k, body);
  const { at, seen } = faceOf(head, r, a);
  mark(g, at(0, 0.42), 0.36 * r, FUR.muzzle, seen, 0.24 * r);
  mark(g, at(0, 0.3), 0.12 * r, PINK, seen, 0.09 * r);
  for (const side of [-1, 1]) {
    mark(g, at(side * 0.46, 0.06), 0.25 * r, EYE.gold, seen, 0.31 * r);
    mark(g, at(side * 0.46, 0.06), 0.1 * r, EYE.slit, seen, 0.25 * r);
    mark(g, at(side * 0.7, 0.42), 0.15 * r, PINK, seen, 0.1 * r);
  }
});

export function drawNightmote(s: AuraStage) {
  const turn = turnAt(s);
  moat(s.back, s, turn);
  if (s.lavish && !s.reduced)
    for (const [i, a] of [1.2, 1.75, 0.8].entries())
      glint(
        s.back,
        spot(s, a * Math.PI, 57),
        7,
        passing(s.t / 5000 + i / 3, 0.15),
        MOAT.shine,
      );
  for (const { i, a } of spread(3, turn + 1.2)) {
    const bob = 0.6 * swing(s, 1800, i / 3),
      { g, p, k } = ride(s, a, R, bob, [0.86, 1.12]);
    kitten(g, s, p, a, k);
  }
}
