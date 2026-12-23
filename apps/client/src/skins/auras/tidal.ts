import {
  cutAt,
  floorShade,
  line,
  nearness,
  spot,
  spread,
  strip,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type G,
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
import { bead, corners } from "./round";
import { standAt, type Corner3 } from "./solid";
import { still } from "./still-part";
import { turning, type Sheet } from "./turning-part";

/**
 * Tidal (Legendary, Tidelotl's raid): a little stream runs in a ring round the
 * fighter, held up by a row of bubbles, and two baby axolotls ride it.
 */
const WATER = {
  ink: 0x17587f,
  deep: 0x2f93c4,
  base: 0x5cc7e8,
  lit: 0xa9ecfa,
  foam: 0xf6ffff,
};
const SKIN = {
  ink: 0x7d2c55,
  base: 0xffa9c6,
  lit: 0xffdce9,
  gill: 0xff6f9f,
  eye: 0x3a1530,
};
/** The stream: its bed's inner and outer edge, and how high its face lies. */
const STREAM = { in: 44, out: 60, h: 13, deep: 6 };

/** The stream's walls: the outer one shows in front, the inner one behind. */
const bed = still((g, s) => {
  const { h, deep } = STREAM,
    edge = (r: number, up: number, from: number, to: number) =>
      line((a) => spot(s, a, r, up), from, to, corners(g, 12)),
    front = (r: number, up: number) => edge(r, up, -0.05, Math.PI + 0.05),
    back = (r: number, up: number) => edge(r, up, Math.PI, TAU);
  // Water sags to a round belly: narrower below than above.
  strip(
    g,
    front(STREAM.out + 1.3, h),
    front(STREAM.out - 5, h - deep - 1.6),
    WATER.ink,
  );
  strip(g, front(STREAM.out, h), front(STREAM.out - 5, h - deep), WATER.deep);
  strip(
    g,
    back(STREAM.in - 1.2, h + 0.4),
    back(STREAM.in + 4, h - deep - 1.4),
    WATER.ink,
  );
  strip(g, back(STREAM.in, h), back(STREAM.in + 4, h - deep), WATER.deep);
});
/** The stream's face: it runs round, with foam and lighter threads on it. */
function face(finer: number): Sheet[] {
  const { h } = STREAM,
    n = 24 * finer,
    round = (r: (a: number) => number, from = 0, to = TAU, steps = n) =>
      line((a) => cutAt(a, r(a)), from, to, steps),
    lap = (a: number, turns: number, by: number) => by * Math.sin(turns * a),
    outer = (a: number) => STREAM.out + lap(a, 9, 0.7),
    inner = (a: number) => STREAM.in + lap(a, 7, 0.6),
    thread = (from: number, long: number, r: number, wide: number) => {
      const w = (a: number) => wide * Math.sin(((a - from) / long) * Math.PI),
        mid = (a: number) => r + lap(a, 4, 1.4);
      return [
        round((a) => mid(a) + w(a), from, from + long, 5 * finer),
        round((a) => mid(a) - w(a), from, from + long, 5 * finer),
      ] as const;
    };
  return [
    {
      h,
      color: WATER.ink,
      bands: [
        [round((a) => outer(a) + 1.2), round((a) => outer(a) - 0.4)],
        [round((a) => inner(a) + 0.4), round((a) => inner(a) - 1.2)],
      ],
    },
    { h, color: WATER.base, bands: [[round(outer), round(inner)]] },
    {
      h,
      color: WATER.foam,
      bands: [
        [
          round((a) => outer(a) - 0.2),
          round((a) => outer(a) - 1.7 - lap(a, 6, 0.8)),
        ],
      ],
    },
    {
      h,
      color: WATER.lit,
      bands: [0.2, 1.8, 3.3, 4.9].map((from, i) =>
        thread(from, 0.95, i % 2 ? 49.5 : 54, 1.2),
      ),
    },
  ];
}
const run = turning(face(1), face(2));

/** The bubbles it rests on: whole behind, and under its near edge in front. */
const BUBBLES = 10;
const bubbles = still((g, s) => {
  const all = Array.from({ length: BUBBLES }, (_, i) => {
    const a = ((i + 0.5) / BUBBLES) * TAU;
    return { a, r: [6.6, 5, 5.8][i % 3] };
  }).sort((p, q) => nearness(p.a) - nearness(q.a));
  for (const { a, r } of all)
    bubble(g, spot(s, a, nearness(a) > 0 ? 57 : 47, r * 0.9), r);
});
function bubble(g: G, p: Pt, r: number) {
  bead(g, p, r + 1, WATER.ink, { few: 8 });
  bead(g, p, r, WATER.lit, { few: 8 });
  bead(g, { x: p.x + r * 0.14, y: p.y + r * 0.2 }, r * 0.66, WATER.base, {
    few: 5,
  });
  bead(g, { x: p.x - r * 0.36, y: p.y - r * 0.4 }, r * 0.26, WATER.foam, {
    few: 4,
  });
}

/** An axolotl, afloat: `u` the way it swims, the water's face at 0. */
const HEAD: Ball = {
    at: [7.5, 0, 6.6],
    r: 9,
    high: 6.8,
    tone: SKIN.base,
    lit: SKIN.lit,
    few: 12,
  },
  BACK: Ball = {
    at: [-4, 0, 2.6],
    r: 7,
    high: 4.4,
    tone: SKIN.base,
    lit: SKIN.lit,
  };
const TAIL: Corner3[] = [
  [-7, 0, 2],
  [-19, 0, 3.4],
];
/** Three frilly gills a side, from its head's middle, in parts of it. */
const GILLS = [-1, 1].flatMap((side) =>
  [
    [1.36, -0.92],
    [1.62, -0.3],
    [1.5, 0.3],
  ].map(([x, y]) => ({ x: side * x, y })),
);
const axolotl = posed((g, s, a, k) => {
  const on = standAt(s, a, k, { short: 0.6, wide: 1 }),
    head = on.at(HEAD.at),
    r = HEAD.r * k,
    gills = (grow: number, color: number) => {
      for (const { x, y } of GILLS)
        bar(
          g,
          { x: head.x + x * 0.5 * r, y: head.y + y * 0.5 * r },
          { x: head.x + x * r, y: head.y + y * r },
          [(1.6 + grow) * k, (1.9 + grow) * k],
          color,
          grow * k,
        );
    },
    tail = (grow: number, color: number) =>
      bar(
        g,
        on.at(TAIL[0]),
        on.at(TAIL[1]),
        [(4 + grow) * k, (0.8 + grow) * k],
        color,
        grow * k,
      ),
    body = [BACK, HEAD];
  // The foam it pushes along.
  const water = on.at([0, 0, 0]);
  bead(g, water, 15 * k, WATER.foam, { few: 10, high: 13 * k * s.flat });
  bead(g, water, 13 * k, WATER.base, { few: 10, high: 11 * k * s.flat });
  tail(1.1, SKIN.ink);
  gills(1.1, SKIN.ink);
  inkBalls(g, on, k, body, SKIN.ink);
  tail(0, SKIN.gill);
  gills(0, SKIN.gill);
  fillBalls(g, on, k, body);
  const { at, seen } = faceOf(head, r, a);
  for (const side of [-1, 1]) {
    mark(g, at(side * 0.56, 0.02), 0.15 * r, SKIN.eye, seen, 0.18 * r);
    mark(g, at(side * 0.72, 0.32), 0.17 * r, SKIN.gill, seen, 0.09 * r);
  }
  mark(g, at(0, 0.26), 0.24 * r, SKIN.eye, seen, 0.07 * r);
});

export function drawTidal(s: AuraStage) {
  const turn = turnAt(s);
  floorShade(s, STREAM.out - 2, 0.45);
  bubbles(s.back, s);
  bed(s.back, s);
  run(s.back, s, turn);
  for (const { i, a } of spread(2, turn + 1.2)) {
    const h = STREAM.h - 0.6 + 0.6 * swing(s, 1800, i / 2),
      { g, p, k } = ride(s, a, (STREAM.in + STREAM.out) / 2, h, [0.9, 0.96]);
    axolotl(g, s, p, a, k);
  }
}
