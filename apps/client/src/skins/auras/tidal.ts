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
import { babyCrab } from "./baby-crab";
import { ride } from "./critter";
import { bead, corners } from "./round";
import { still } from "./still-part";
import { turning, type Sheet } from "./turning-part";

/**
 * Tidal (Legendary, Crabalot's raid): a little stream runs in a ring round the
 * fighter, held up by a row of bubbles, and two baby crabs
 * ride it, a sandcastle on each one's back (baby-crab.ts).
 */
const WATER = {
  ink: 0x17587f,
  deep: 0x2f93c4,
  base: 0x5cc7e8,
  lit: 0xa9ecfa,
  foam: 0xf6ffff,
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
    n = 22 * finer,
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
      bands: [0.2, 2.3, 4.4].map((from, i) =>
        thread(from, 1.1, i % 2 ? 49.5 : 54, 1.2),
      ),
    },
  ];
}
const run = turning(face(1), face(2));

/** The bubbles it rests on: whole behind, and under its near edge in front. */
const BUBBLES = 8;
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

export function drawTidal(s: AuraStage) {
  const turn = turnAt(s);
  floorShade(s, STREAM.out - 2, 0.45);
  bubbles(s.back, s);
  bed(s.back, s);
  run(s.back, s, turn);
  for (const { i, a } of spread(2, turn + 1.2)) {
    const h = STREAM.h - 0.6 + 0.6 * swing(s, 1800, i / 2),
      { g, p, k } = ride(
        s,
        a,
        (STREAM.in + STREAM.out) / 2 + 3,
        h,
        [0.88, 0.93],
      );
    babyCrab(g, s, p, a, k);
  }
}
