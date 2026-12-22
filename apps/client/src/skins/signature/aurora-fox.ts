import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, pop, span } from "../fx-timing";
import { seasonLook } from "./season";
import {
  cutStar,
  contactShadow,
  curveAt,
  limb,
  softPool,
  solidShape,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import type { DrawnVictory } from "./victory";

/**
 * Aurora Trails finale (a season's finale): the season's stars fall and stop
 * in the air at the winner's side, lines join them into the figure of a fox,
 * and the figure fills with white fur. Its tail is the northern light: it
 * unrolls along the floor behind the winner and stands up on the other side.
 *
 * Seconds: stars in place by 0.3, joined by 0.42, a fox by 0.52; the tail
 * unrolls 0.46–0.87 and sways, and is drawn in again 2.05–2.44; the fox
 * turns back to stars 2.38–2.7, all gone by 3.
 */
const LENGTH = 3;
const LOOK = seasonLook("aurora");

const INK = 0x1f3350;
const FUR = { shade: 0xa9bfe0, base: 0xe4eefb, lit: 0xffffff };
const LIGHT = {
  edge: 0x1c6f7c,
  green: 0x37d6a0,
  mint: LOOK.hot,
  violet: 0x8f74ff,
  rose: 0xff9fd6,
  core: LOOK.core,
};
/** Where the fox sits: its middle, and the line it sits on. */
const FOX = { x: -84, y: -4 };

/** Its figure, sitting with its back to the winner: once round, from the nape. */
const BODY: Pt[] = [
  { x: 2, y: -56 },
  { x: 11, y: -46 },
  { x: 20, y: -33 },
  { x: 26, y: -18 },
  { x: 25, y: -5 },
  { x: 17, y: 0 },
  { x: -2, y: 1 },
  { x: -19, y: 1 },
  { x: -23, y: -3 },
  { x: -17, y: -7 },
  { x: -16, y: -24 },
  { x: -19, y: -38 },
  { x: -17, y: -52 },
];
/** Its head, turned to us, round its own middle. */
const HEAD_AT: Pt = { x: -9, y: -64 };
const HEAD: Pt[] = [
  { x: 0, y: -12 },
  { x: 8, y: -13 },
  { x: 16, y: -31 },
  { x: 20, y: -9 },
  { x: 25, y: 3 },
  { x: 15, y: 8 },
  { x: 6, y: 14 },
  { x: 0, y: 16 },
  { x: -6, y: 14 },
  { x: -15, y: 8 },
  { x: -25, y: 3 },
  { x: -20, y: -9 },
  { x: -16, y: -31 },
  { x: -8, y: -13 },
];

/** The figure's stars, and the lines that join them. */
const STARS: Pt[] = [
  { x: 7, y: -95 },
  { x: -25, y: -95 },
  { x: 15, y: -62 },
  { x: -33, y: -62 },
  { x: -9, y: -49 },
  { x: 24, y: -20 },
  { x: 16, y: 0 },
  { x: -20, y: 0 },
];
const LINKS = [
  [0, 2],
  [2, 4],
  [4, 3],
  [3, 1],
  [1, 0],
  [2, 5],
  [5, 6],
  [6, 7],
  [7, 4],
] as const;

/** The tail's middle line, from inside the fox's back round to its tip. */
const TAIL: Pt[] = [
  { x: -74, y: -20 },
  { x: -40, y: -6 },
  { x: 6, y: 3 },
  { x: 58, y: 2 },
  { x: 97, y: -18 },
  { x: 108, y: -56 },
  { x: 98, y: -94 },
  { x: 100, y: -122 },
  { x: 112, y: -146 },
];
/** A point `k` of the way along it, as it sways. */
function tailAt(k: number, t: number): Pt {
  const p = curveAt(TAIL, k),
    sway = Math.max(0, k - 0.45) * 13;
  return {
    x: p.x + sway * Math.sin(t * 2.6 - k * 3),
    y: p.y + 0.4 * sway * Math.cos(t * 2.1 - k * 4),
  };
}
/** Its half width there: full where it leaves the back, fullest past its middle. */
const bushy = (k: number) =>
  (9 + 15 * smoothstep(0.02, 0.6, k)) *
  Math.max(0, 1 - Math.max(0, (k - 0.6) / 0.4) ** 1.9) ** 0.8;

/**
 * Long soft locks on the outer side: where each starts and ends, and how far
 * out it reaches. The last ones make the tip.
 */
const LOCKS = [
  { from: 0.34, to: 0.55, out: 9 },
  { from: 0.53, to: 0.73, out: 11 },
  { from: 0.71, to: 0.87, out: 10 },
];
type Lock = (typeof LOCKS)[number];

/**
 * The tail unrolled as far as `out`. `at(k, v)` is a point `k` of the way
 * along what is unrolled and `v` across it: -1 its outer side, 1 the inside
 * of its bend, where the light falls.
 */
function tailSpace(s: Stage, t: number, out: number) {
  const full = mix(0.5, 1, out) * Math.min(1, out * 5);
  return (k: number, v: number, past = 0, on = 0): Pt => {
    const p = tailAt(k * out, t),
      q = tailAt(Math.min(1, k * out + 0.012), t),
      b = tailAt(Math.max(0, k * out - 0.012), t),
      l = Math.hypot(q.x - b.x, q.y - b.y) || 1,
      dx = (q.x - b.x) / l,
      dy = (q.y - b.y) / l,
      d = (bushy(k) * v + past) * full,
      f = on * full;
    return s.at({ x: p.x + dy * d + dx * f, y: p.y - dx * d + dy * f });
  };
}

type TailSpace = ReturnType<typeof tailSpace>;
/** A lock's outer edge: it leaves the tail slowly, curves out to a point. */
const lockEdge = (at: TailSpace, o: Lock, n: number) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    return at(
      mix(o.from, o.to, u),
      -1,
      -o.out * u ** 2.1,
      o.out * 0.7 * u ** 3,
    );
  });
/** The edge under it, back from its point to where the next one starts. */
const lockBack = (at: TailSpace, o: Lock, n: number) =>
  Array.from({ length: n }, (_, i) => {
    const u = 1 - (i + 1) / n;
    return at(o.to - 0.02 * (1 - u), -1, -o.out * u ** 0.8, o.out * 0.7 * u);
  });

/** Aurora light flows along it: green, sky, violet, rose, never still. */
function flowing(k: number, t: number): number {
  const hue =
      k < 0.45
        ? mixColour(LIGHT.green, 0x4fc3e8, smoothstep(0.08, 0.45, k))
        : k < 0.68
          ? mixColour(0x4fc3e8, LIGHT.violet, smoothstep(0.45, 0.68, k))
          : mixColour(LIGHT.violet, LIGHT.rose, smoothstep(0.68, 0.9, k)),
    wave = 0.5 + 0.5 * Math.sin(k * 15 - t * 4.5);
  return mixColour(hue, LIGHT.mint, 0.34 * wave ** 2);
}

function tail(g: G, s: Stage, t: number, out: number, plain: boolean) {
  if (out <= 0.04) return;
  // Its outline thins with it as it goes, so no speck is left.
  const line = 2.2 * s.u * Math.min(1, out * 4);
  const at = tailSpace(s, t, out),
    n = plain ? 26 : 34,
    along = (v: number, from: number, to: number, m: number) =>
      Array.from({ length: m + 1 }, (_, i) => at(mix(from, to, i / m), v)),
    per = plain ? 4 : 7,
    /** Out along each lock and back in under the next one. */
    outer = [
      ...along(-1, 0, LOCKS[0].from, plain ? 6 : 12),
      ...LOCKS.flatMap((o) => [...lockEdge(at, o, per), ...lockBack(at, o, 3)]),
      ...along(-1, 0.88, 1, 5),
    ],
    inner = along(1, 0, 1, n);
  solidShape(
    g,
    [...outer, ...[...inner].reverse()],
    mixColour(LIGHT.violet, INK, 0.3),
    INK,
    line,
  );
  // The locks' own colour, then the rounded body over their roots.
  const lock = (o: Lock, tone: number, root: number) =>
    g
      .fillStyle(tone)
      .fillPoints(
        [
          at(o.from, root),
          ...lockEdge(at, o, per),
          ...lockBack(at, o, 3),
          at(o.to - 0.02, root),
        ],
        true,
      );
  for (const o of LOCKS)
    lock(o, mixColour(flowing(mix(o.from, o.to, 0.7), t), INK, 0.3), -0.6);
  // Shaded on its outer side, lit on the inside of the bend: small steps, so
  // it turns round softly. Each piece runs on under the next one.
  const steps = plain ? 3 : 6;
  for (let j = 0; j < steps; j++) {
    const u = j / (steps - 1),
      from = mix(-1, 0.45, u);
    for (let i = 0; i < n; i++) {
      const k = i / n,
        k1 = Math.min(1, (i + 1.6) / n),
        hue = flowing(k, t),
        tone =
          u < 0.5
            ? mixColour(mixColour(hue, INK, 0.3), hue, u * 2)
            : mixColour(hue, 0xffffff, (u * 2 - 1) * 0.42);
      g.fillStyle(tone).fillPoints(
        [at(k, from), at(k1, from), at(k1, 1), at(k, 1)],
        true,
      );
    }
  }
  // A few long hairs, swept from the lit side out to the locks.
  if (!plain)
    for (const [i, o] of LOCKS.entries()) {
      const a = o.from - 0.1,
        line = [0, 0.35, 0.7, 1].map((u) =>
          at(mix(a, o.to - 0.06, u), mix(0.4, -0.86, u ** 1.4)),
        );
      g.fillStyle(
        mixColour(flowing(a + 0.08, t), i % 2 ? 0xffffff : INK, 0.26),
      ).fillPoints(
        limb(line, (k) => 1.5 * s.u * Math.sin(Math.PI * k) + 0.05, 9),
        true,
      );
    }
  // The white of a fox's tail tip, running down into the colour in points.
  const rim = (v: number) => along(v, 0.8, 1, 8),
    points = [
      at(0.755, 0.55),
      at(0.82, 0.3),
      at(0.735, 0),
      at(0.81, -0.32),
      at(0.745, -0.62),
    ];
  g.fillStyle(FUR.lit).fillPoints(
    [...rim(1).reverse(), ...points, ...rim(-1)],
    true,
  );
  g.fillStyle(mixColour(FUR.shade, LIGHT.violet, 0.12)).fillPoints(
    [at(0.745, -0.62), ...rim(-1), ...along(-0.3, 0.84, 0.97, 6).reverse()],
    true,
  );
  lock(LOCKS[2], FUR.shade, -0.9);
}

/** The fox itself, sitting: haunch, chest, front leg, and its face to us. */
function fox(g: G, s: Stage, t: number, a: number) {
  const breath = 0.8 * Math.sin(t * 3),
    at = (p: Pt) => s.at({ x: FOX.x + p.x, y: FOX.y + p.y }),
    set = (pts: [number, number][]) => pts.map(([x, y]) => at({ x, y }));
  solidShape(g, BODY.map(at), FUR.base, INK, 2.2 * s.u, a);
  // Its back and haunch are turned from the light.
  g.fillStyle(FUR.shade, a).fillPoints(
    set([
      [2, -56],
      [11, -46],
      [20, -33],
      [26, -18],
      [25, -5],
      [17, 0],
      [5, 0.6],
      [15, -10],
      [13, -26],
      [6, -40],
    ]),
    true,
  );
  // Chest ruff in points, and the near front leg down to its paw.
  g.fillStyle(FUR.lit, a).fillPoints(
    set([
      [-17, -50],
      [1, -50],
      [-1, -36],
      [-5, -40],
      [-8, -28],
      [-11, -37],
      [-16, -31],
    ]),
    true,
  );
  g.lineStyle(1.7 * s.u, INK, 0.9 * a);
  g.strokePoints(
    set([
      [-6, -24],
      [-7, -8],
      [-13, -3],
    ]),
  );
  g.strokePoints(
    set([
      [2, -4],
      [5, -14],
      [13, -19],
      [20, -15],
    ]),
  );
  const h = (p: Pt) =>
      at({ x: HEAD_AT.x + p.x, y: HEAD_AT.y + p.y + breath * 0.6 }),
    face = (pts: [number, number][]) => pts.map(([x, y]) => h({ x, y }));
  solidShape(g, HEAD.map(h), FUR.base, INK, 2.2 * s.u, a);
  // Ears: the season's mint within, violet at the tips.
  for (const way of [-1, 1]) {
    g.fillStyle(LIGHT.violet, a).fillPoints(
      face([
        [16 * way, -30],
        [18.2 * way, -20],
        [12 * way, -21.5],
      ]),
      true,
    );
    g.fillStyle(LIGHT.mint, a).fillPoints(
      face([
        [14.4 * way, -20.6],
        [17 * way, -10],
        [10.6 * way, -12.6],
      ]),
      true,
    );
    // Cheeks: white, in points, shaded under on the far side.
    g.fillStyle(way < 0 ? FUR.lit : 0xf3f8ff, a).fillPoints(
      face([
        [0, 3],
        [9 * way, -1],
        [23 * way, 2.6],
        [14.6 * way, 7.4],
        [6 * way, 13],
        [0, 15],
      ]),
      true,
    );
  }
  g.fillStyle(LIGHT.mint, a).fillPoints(
    face([
      [0, -11],
      [3, -6],
      [0, 0],
      [-3, -6],
    ]),
    true,
  );
  // Eyes shut and smiling, a small nose.
  g.lineStyle(2.3 * s.u, INK, a);
  for (const way of [-1, 1])
    g.strokePoints(
      face([
        [6 * way, 0.4],
        [8 * way, -2.6],
        [11 * way, -3.2],
        [14 * way, -0.6],
      ]),
    );
  g.fillStyle(INK, a).fillPoints(
    face([
      [-2.8, 7],
      [2.8, 7],
      [0, 10.6],
    ]),
    true,
  );
}

/** The figure in stars: they fall into place, lines join them. */
function figure(g: G, s: Stage, t: number, leave: number, a: number) {
  const place = (i: number): Pt => {
    const k = easeOut(span(t, i * 0.018, i * 0.018 + 0.2)),
      drift = leave * (12 + 22 * hash(i + 5));
    return {
      x: FOX.x + STARS[i].x + 34 * (1 - k) + drift * (hash(i) - 0.5) * 0.8,
      y: Math.max(-140, FOX.y + STARS[i].y - 74 * (1 - k) - drift),
    };
  };
  const lines =
    a *
    Math.max(
      smoothstep(0.22, 0.34, t) * (1 - smoothstep(0.46, 0.7, t)),
      smoothstep(2.35, 2.5, t) * (1 - smoothstep(2.55, 2.8, t)),
    );
  if (lines > 0)
    for (const [w, colour] of [
      [3.6, INK],
      [1.6, LOOK.hot],
    ] as const) {
      g.lineStyle(w * s.u, colour, lines);
      for (const [i, j] of LINKS) {
        const p = s.at(place(i)),
          q = s.at(place(j));
        g.lineBetween(p.x, p.y, q.x, q.y);
      }
    }
  STARS.forEach((_, i) => {
    const k = span(t, i * 0.018, i * 0.018 + 0.2),
      p = s.at(place(i)),
      show = a * Math.min(1, k * 4);
    if (show <= 0) return;
    if (k < 1)
      g.fillStyle(LOOK.hot, 0.6 * show).fillTriangle(
        p.x - 3 * s.u,
        p.y - 2 * s.u,
        p.x + 3 * s.u,
        p.y + 2 * s.u,
        p.x + 12 * s.u,
        p.y - 25 * s.u,
      );
    // On its coat they stay as small bright points.
    const size = mix(8.5, 4.6, smoothstep(0.42, 0.6, t) * (1 - leave));
    cutStar(g, p.x, p.y, size * s.u, LOOK.star, show, 0.3 * Math.sin(t + i));
  });
}

export const AURORA_FOX: DrawnVictory = {
  length: LENGTH,
  still: 1,
  reach: { w: 284, h: 212, feet: 0.69 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    const s = stageAt(x, y, sc),
      a = Math.min(1, t * 9) * (1 - smoothstep(2.6, LENGTH, t)),
      leave = smoothstep(2.35, LENGTH, t),
      fur = a * smoothstep(0.38, 0.52, t) * (1 - smoothstep(2.38, 2.62, t)),
      out = pop(span(t, 0.46, 0.87)) * (1 - smoothstep(2.05, 2.44, t)),
      steps = plain ? 4 : 9;
    if (a <= 0) return;
    softPool(
      under,
      s,
      { x: FOX.x, y: FOX.y + 1, w: 84, flat },
      INK,
      0.55 * fur,
      steps,
    );
    softPool(
      under,
      s,
      { x: 24, y: 2, w: 214, flat },
      LIGHT.green,
      0.5 * a * Math.max(0, Math.min(1, out)),
      steps,
    );
    contactShadow(under, s, { x: FOX.x + 1, y: FOX.y, w: 48 }, fur);
    tail(under, s, t, Math.min(1, out), plain);
    if (fur > 0) fox(under, s, t, fur);
    figure(under, s, t, leave, a);
  },
};
