import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import {
  contactShadow,
  curveAt,
  cutStar,
  limb,
  outOf,
  roundOff,
  softPool,
  solidShape,
  stageAt,
  type G,
  type Pen,
  type Pt,
  type Stage,
} from "./shapes";
import { faded } from "./pens";
import type { DrawnVictory } from "./victory";

/**
 * Trophy (Champion's finale): a gold cup as big as the winner rises beside
 * them on a marble step, red ribbons unroll from its handles, a glint runs
 * over it, and a shower of gold stars drops into it until it brims.
 *
 * Seconds: up at 0.42 with a small bounce, ribbons out by 0.8, the glint
 * 0.6–1.05 and 1.9–2.3, stars falling in 0.55–1.9; it sinks 2.4–2.92.
 */
const LENGTH = 3;
/** Drawn a little larger than it shows, to keep to an Epic's room. */
const SIZE = 0.88;
/** The cup's middle, to the winner's left. */
const AT = -91;

const GOLD = {
  ink: 0x6a3606,
  deep: 0xb86a12,
  shade: 0xdd9320,
  base: 0xffc53a,
  lit: 0xffeb9c,
};
const STEP = { ink: 0x2c2338, base: 0xd8d3e6, lit: 0xffffff, shade: 0x968fb0 };
const SILK = { ink: 0x5b0f22, base: 0xe83a51, lit: 0xff8d90, shade: 0xa81c3c };

type Place = (x: number, up: number) => Pt;
const outAt = (t: number) => {
  const k = span(t, 0.02, 0.42);
  return (
    (easeOut(k) + 0.06 * Math.sin(k * Math.PI * 2) * (1 - k)) *
    (1 - smoothstep(2.4, 2.92, t) ** 1.2)
  );
};

/** The bowl's half width at height `up` (its rim is at 112). */
const BOWL: [number, number][] = [
  [4, 53],
  [9, 57],
  [18, 65],
  [25, 77],
  [28.5, 91],
  [30, 106],
  [32, 112],
];
const bowl = (at: Place, u0: number, u1: number, top = 112) => {
  const side = BOWL.map(([w, up]): [number, number] => [w, Math.min(top, up)]);
  return [
    ...side.map(([w, up]) => at(w * u0, up)),
    ...side.reverse().map(([w, up]) => at(w * u1, up)),
  ];
};

function step(pen: Pen, at: Place, s: Stage) {
  for (const [w, y0, y1] of [
    [33, -2, 12],
    [26, 12, 24],
  ]) {
    pen.solid(
      [at(-w, y0), at(-w, y1), at(w, y1), at(w, y0)],
      STEP.base,
      STEP.ink,
      1.9 * s.u,
    );
    pen.fill(
      [at(-w, y1 - 3.4), at(-w, y1), at(w, y1), at(w, y1 - 3.4)],
      STEP.lit,
    );
    pen.fill(
      [at(w * 0.52, y0), at(w * 0.52, y1 - 3.4), at(w, y1 - 3.4), at(w, y0)],
      STEP.shade,
    );
  }
  // A gold plate with a star cut in it, no words.
  pen.solid(
    [at(-12, 13.5), at(-12, 20), at(12, 20), at(12, 13.5)],
    GOLD.base,
    GOLD.ink,
    1.2 * s.u,
  );
}

function cup(g: G, pen: Pen, at: Place, s: Stage, t: number, plain: boolean) {
  // Handles behind the bowl: two rounded ears.
  for (const way of [-1, 1]) {
    const line: Pt[] = [
        [27, 103],
        [40, 107],
        [46, 95],
        [40, 79],
        [22, 69],
      ].map(([x, up]) => at(way * x, up)),
      ear = (w: number) => limb(line, () => w * s.u, plain ? 9 : 16);
    pen.solid(ear(3.7), way < 0 ? GOLD.base : GOLD.shade, GOLD.ink, 1.8 * s.u);
    if (!plain) pen.fill(ear(1.1), GOLD.lit);
  }
  // Foot and stem, with a round knob.
  pen.solid(
    [
      at(-17, 24),
      at(-15, 29),
      at(-6, 34),
      at(-4, 42),
      at(-4, 55),
      at(4, 55),
      at(4, 42),
      at(6, 34),
      at(15, 29),
      at(17, 24),
    ],
    GOLD.shade,
    GOLD.ink,
    1.8 * s.u,
  );
  pen.fill(
    [
      at(-15, 25),
      at(-13, 29),
      at(-5, 34),
      at(-3, 42),
      at(-3, 54),
      at(-0.5, 54),
      at(-1, 40),
      at(-3, 30),
      at(-4, 25),
    ],
    GOLD.lit,
  );
  pen.solid(
    roundOff([at(-8, 45), at(0, 40.5), at(8, 45), at(0, 49.5)], 4),
    GOLD.base,
    GOLD.ink,
    1.6 * s.u,
  );
  // The bowl: lit from the left, a deep right side, light from the floor.
  pen.solid(bowl(at, -1, 1), GOLD.base, GOLD.ink, 2 * s.u);
  pen.fill(bowl(at, -0.86, -0.5), GOLD.lit);
  pen.fill(bowl(at, 0.36, 1), GOLD.shade);
  pen.fill(bowl(at, 0.76, 0.97), GOLD.deep);
  if (!plain) {
    // Fluting low on the bowl.
    for (const u of [-0.62, -0.2, 0.22, 0.62])
      pen.line(
        [at(4 * u, 54), at(18 * u, 65), at(23 * u, 74)],
        1.2 * s.u,
        GOLD.deep,
        0.8,
      );
    // A star in relief.
    const c = at(-1, 90);
    if (pen.seen(at(0, 78)))
      cutStar(
        g,
        c.x,
        c.y,
        13 * s.u,
        { ink: GOLD.deep, lit: GOLD.lit, shade: GOLD.base },
        1,
      );
  }
  // The rim: its far edge, the dark inside, stars brimming, its lip.
  const ring = (w: number, h: number, up: number, half?: "near") =>
    Array.from({ length: 20 }, (_, i) => {
      const a = (i / (half ? 19 : 20)) * Math.PI * (half ? 1 : 2);
      return at(Math.cos(a) * w, up - Math.sin(a) * h);
    });
  pen.solid(ring(33.5, 6.4, 112), GOLD.lit, GOLD.ink, 1.8 * s.u);
  pen.fill(ring(29, 4.4, 112), GOLD.deep);
  return ring;
}

/** Stars dropping into the cup; they pile up in its mouth. */
function stars(
  g: G,
  pen: Pen,
  at: Place,
  s: Stage,
  t: number,
  /** They go out as the cup sinks to the floor. */
  shown: number,
  plain: boolean,
) {
  const n = plain ? 9 : 17,
    tone = (i: number) =>
      i % 3
        ? { ink: GOLD.ink, lit: 0xfff6c9, shade: GOLD.base }
        : { ink: SILK.ink, lit: 0xffd0c8, shade: SILK.base };
  for (let i = 0; i < n; i++) {
    const from = 0.5 + (i / n) * 1.05,
      k = span(t, from, from + 0.4),
      v = hash(i + 4) * 2 - 1,
      seat = at(
        v * 21,
        113 + 5 * (1 - v * v) * hash(i + 8) + (i > n * 0.6 ? 3 : 0),
      );
    if (k <= 0) continue;
    const a = smoothstep(0, 0.2, k) * shown,
      // In from over the cup, a little from the side.
      p = {
        x: seat.x + (v * 18 - 10) * (1 - k) * s.u,
        y: seat.y - 42 * (1 - k * k) * s.u,
      };
    if (pen.seen(p))
      cutStar(
        g,
        p.x,
        p.y,
        mix(6, 8.4, hash(i)) * s.u,
        tone(i),
        a,
        hash(i) * 3 + (1 - k) * 5,
      );
  }
}

/** A silk ribbon from each handle, unrolling to the floor in a wave. */
function ribbons(pen: Pen, at: Place, s: Stage, t: number, plain: boolean) {
  for (const way of [-1, 1]) {
    const k = easeOut(span(t, 0.4, 0.82));
    if (k <= 0.02) return;
    const long = (way < 0 ? 58 : 66) * k,
      line = Array.from({ length: 6 }, (_, i) => {
        const q = i / 5;
        return at(
          way * (39 - 3 * q) + 5.5 * Math.sin(q * 6 - t * 3.2 + way) * q,
          88 - long * q,
        );
      }),
      half = 5 * s.u,
      silk = limb(line, () => half, plain ? 6 : 12),
      n = silk.length / 2,
      end = curveAt(line, 0.9);
    // A swallow's tail cut into its end.
    const cut = [
      ...silk.slice(0, n),
      ...(k > 0.4 ? [end] : []),
      ...silk.slice(n),
    ];
    pen.solid(cut, SILK.base, SILK.ink, 1.6 * s.u);
    if (!plain) {
      pen.fill(
        [
          ...silk.slice(0, n),
          ...Array.from({ length: n }, (_, i) =>
            curveAt(line, (1 - i / (n - 1)) * 0.9),
          ),
        ],
        way < 0 ? SILK.lit : SILK.shade,
      );
    }
    // The bow it hangs from.
    pen.solid(
      roundOff(
        [at(way * 39 - 7, 93), at(way * 39 - 1, 89), at(way * 39 - 7, 84)],
        3,
      ),
      SILK.base,
      SILK.ink,
      1.3 * s.u,
    );
    pen.solid(
      roundOff(
        [at(way * 39 + 7, 93), at(way * 39 + 1, 89), at(way * 39 + 7, 84)],
        3,
      ),
      SILK.shade,
      SILK.ink,
      1.3 * s.u,
    );
    pen.spot(at(way * 39, 88.6), 2.7 * s.u, SILK.lit);
  }
}

export const TROPHY: DrawnVictory = {
  length: LENGTH,
  still: 1.25,
  reach: { w: 258, h: 172, feet: 0.727 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc, SIZE),
      out = outAt(t);
    if (out <= 0.01) return;
    const at: Place = (dx, up) =>
        s.at({ x: AT + dx, y: 5 - up + (1 - out) * 132 }),
      // Its rim fades as it reaches the floor, so no lone sliver is left.
      soft = faded(under, smoothstep(0.08, 0.26, out)),
      pen = outOf(soft, s.at({ x: 0, y: 7 }).y);
    softPool(
      under,
      s,
      { x: AT + 6, y: 8, w: 100, flat },
      GOLD.base,
      0.75 * out,
      plain ? 4 : 8,
    );
    contactShadow(under, s, { x: AT, y: 5, w: 68 }, Math.min(1, out * 2));
    step(pen, at, s);
    const ring = cup(soft, pen, at, s, t, plain);
    stars(soft, pen, at, s, t, smoothstep(0.12, 0.4, out), plain);
    // The near lip stands in front of the stars.
    const lip = [
      ...ring(33.5, 6.4, 112, "near"),
      ...ring(29.5, 4.2, 111.5, "near").reverse(),
    ];
    pen.fill(lip, GOLD.base);
    pen.line(ring(33.5, 6.4, 112, "near"), 1.7 * s.u, GOLD.ink);
    ribbons(pen, at, s, t, plain);
    // The glint, sliding across the bowl.
    for (const [a, b] of [
      [0.6, 1.05],
      [1.9, 2.3],
    ]) {
      const k = span(t, a, b);
      if (k <= 0 || k >= 1) continue;
      const u = mix(-1, 0.9, k);
      pen.fill(
        bowl(at, u, Math.min(1, u + 0.24), 107),
        0xffffff,
        0.8 * Math.sin(Math.PI * k),
      );
      const spark = Math.sin(Math.PI * span(k, 0.5, 1)),
        c = at(29, 111);
      if (spark > 0 && pen.seen(c))
        cutStar(
          under,
          c.x,
          c.y,
          13 * spark * s.u,
          { ink: GOLD.ink, lit: 0xffffff, shade: GOLD.lit },
          spark,
        );
    }
    if (pen.seen(at(0, 10)))
      solidShape(
        under,
        [at(-3, 16.8), at(0, 19), at(3, 16.8), at(0, 14.6)],
        GOLD.deep,
        GOLD.ink,
        0.4 * s.u,
      );
  },
};
