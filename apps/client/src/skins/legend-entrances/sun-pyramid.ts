import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, life, mix, pop, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { aboveFloor, faded } from "../signature/pens";
import {
  billow,
  contactShadow,
  cutStar,
  softPool,
  solidShape,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import { drawDatePalm } from "./date-palm";

/**
 * Sun Dynasty's entrance: a pyramid builds itself behind its pharaoh. The
 * courses slide in from both sides and lock, a cap of gold flies up onto the
 * top, its light runs down every edge, and two date palms spring up at its
 * foot. No god's sign (the owner's rule for 2.0), so no guardian stands there.
 *
 * Seconds: a course every 0.08 from 0, the cap on by 0.86, the light at the
 * foot by 1.25, the palms open by 1.45; from 2 it sinks back into its sand.
 */
const LENGTH = 2.5;
const COURSES = 7;
const EVERY = 0.08,
  SLIDE = 0.22;
const CAPPED = 0.86,
  LIT = 1.25;
const STONE = {
  ink: 0x5b3416,
  lit: 0xf7d692,
  lit2: 0xeec37a,
  dark: 0xc58a48,
  dark2: 0xb47a3c,
};
const GOLD = { ink: 0x6a3606, base: 0xffc53a, lit: 0xfff3b4, shade: 0xd98e1e };
const INLAY = [0x2456b8, 0xd2452e, 0x1f9c94];
const SAND = { ink: 0xb07c3c, base: 0xf3d595, lit: 0xffedc0 };
const LIGHT = 0xfff0a8;

/** Its corners: the top, the foot's two ends, and the corner toward us. */
const TOP = { x: 0, y: -112 },
  LEFT = { x: -116, y: -10 },
  RIGHT = { x: 112, y: -13 },
  NEAR = { x: 44, y: 2 };
/** How tall a palm is, its crown shut. */
const PALM = 74;
/** How much of the way down the cap reaches. */
const CAP = 0.2;
const down = (to: Pt, k: number): Pt => ({
  x: mix(TOP.x, to.x, k),
  y: mix(TOP.y, to.y, k),
});
/** Where course `i` (0 at the foot) begins and ends, down from the top. */
const course = (i: number) => {
  const deep = (1 - CAP) / COURSES;
  return { top: 1 - deep * (i + 1), foot: 1 - deep * i };
};

function drawCourse(g: G, s: Stage, i: number, t: number, plain: boolean) {
  const from = i * EVERY,
    k = span(t, from, from + SLIDE);
  if (k <= 0) return;
  const way = i % 2 ? 1 : -1,
    left = 1 - easeOut(k),
    // It comes in over the course below, and drops the last bit onto it.
    dx = way * 46 * left,
    dy = -7 * Math.sin(Math.PI * Math.min(1, k * 1.1)) * (k < 0.9 ? 1 : 0),
    at = (p: Pt) =>
      s.at({ x: Math.max(-140, Math.min(140, p.x + dx)), y: p.y + dy }),
    { top, foot } = course(i),
    pen = faded(g, Math.min(1, k * 3)),
    face = (to: Pt, tone: number, light: number) => {
      const a = down(to, top),
        b = down(to, foot),
        c = down(NEAR, foot),
        d = down(NEAR, top);
      solidShape(pen, [a, b, c, d].map(at), tone, STONE.ink, 1.5 * s.u);
      if (plain) return;
      // Light along the upper edge of each block, and its joints.
      pen.lineStyle(1.7 * s.u, light).strokePoints(
        [
          { x: mix(a.x, b.x, 0.16), y: mix(a.y, b.y, 0.16) + 0.4 },
          { x: mix(d.x, c.x, 0.16), y: mix(d.y, c.y, 0.16) + 0.4 },
        ].map(at),
      );
      const wide = Math.hypot(b.x - c.x, b.y - c.y),
        blocks = Math.max(1, Math.round(wide / 27));
      pen.lineStyle(1.1 * s.u, STONE.ink, 0.75);
      for (let j = 1; j < blocks + 1; j++) {
        const q = (j - (i % 2 ? 0.5 : 0)) / blocks;
        if (q <= 0.04 || q >= 0.96) continue;
        pen.strokePoints(
          [
            { x: mix(a.x, d.x, q), y: mix(a.y, d.y, q) },
            { x: mix(b.x, c.x, q), y: mix(b.y, c.y, q) },
          ].map(at),
        );
      }
    };
  face(RIGHT, i % 2 ? STONE.dark : STONE.dark2, 0xdba35e);
  face(LEFT, i % 2 ? STONE.lit : STONE.lit2, 0xfff0c4);
}

/** A band of inlay round the middle, lit when the light comes past. */
function inlay(g: G, s: Stage, t: number, plain: boolean) {
  const on = smoothstep(CAPPED + 0.12, CAPPED + 0.32, t);
  if (on <= 0) return;
  const { top, foot } = course(3),
    a = mix(top, foot, 0.34),
    b = mix(top, foot, 0.86),
    n = plain ? 5 : 9;
  for (const [to, shade] of [
    [LEFT, 1],
    [RIGHT, 0.8],
  ] as const)
    for (let j = 0; j < n; j++) {
      const p = (k: number, q: number) => {
          const l = down(to, k),
            m = down(NEAR, k);
          return s.at({ x: mix(l.x, m.x, q), y: mix(l.y, m.y, q) });
        },
        q0 = (j + 0.24) / n,
        q1 = (j + 0.76) / n;
      solidShape(
        g,
        [p(a, q0), p(a, q1), p(b, q1), p(b, q0)],
        INLAY[j % 3],
        GOLD.base,
        1.1 * s.u,
        on * shade,
      );
    }
}

/** The cap of gold: it flies in low from the left and settles on the top. */
function cap(g: G, s: Stage, t: number) {
  const k = span(t, 0.52, CAPPED);
  if (k <= 0) return;
  const fly = easeOut(k),
    dx = mix(-104, 0, fly),
    dy = mix(66, 0, fly ** 0.8) + 1.6 * life(t, 0.8, 0.86, 0.88, 0.98),
    pen = faded(g, Math.min(1, k * 4)),
    at = (p: Pt) => s.at({ x: p.x + dx, y: p.y + dy }),
    l = down(LEFT, CAP * 1.06),
    r = down(RIGHT, CAP * 1.06),
    n = down(NEAR, CAP * 1.06);
  solidShape(pen, [TOP, l, n, r].map(at), GOLD.base, GOLD.ink, 1.7 * s.u);
  pen.fillStyle(GOLD.shade).fillPoints([TOP, n, r].map(at), true);
  pen.fillStyle(GOLD.lit).fillPoints(
    [
      { x: TOP.x - 0.6, y: TOP.y + 3 },
      { x: mix(TOP.x, l.x, 0.9), y: mix(TOP.y, l.y, 0.92) },
      { x: mix(TOP.x, l.x, 0.62), y: mix(TOP.y, l.y, 0.98) },
    ].map(at),
    true,
  );
}

/** The cap's light: out to both sides, and down the edges to the foot. */
function light(g: G, s: Stage, t: number, plain: boolean) {
  const on = life(t, CAPPED, CAPPED + 0.14, 1.75, 2.1);
  if (on <= 0) return;
  const run = easeOut(span(t, CAPPED, LIT)),
    line = (to: Pt) => [TOP, down(to, run)].map(s.at);
  for (const to of [LEFT, NEAR, RIGHT]) {
    g.lineStyle(6 * s.u, 0xffc53a, 0.35 * on).strokePoints(line(to));
    g.lineStyle(2.6 * s.u, LIGHT, on).strokePoints(line(to));
    const tip = s.at(down(to, run)),
      flare = life(t, CAPPED, CAPPED + 0.1, LIT, LIT + 0.35);
    if (!plain)
      cutStar(
        g,
        tip.x,
        tip.y,
        9 * flare * s.u,
        { ink: GOLD.ink, lit: 0xffffff, shade: GOLD.lit },
        flare,
      );
  }
}
/** Rays from behind the cap: broad at the top, each running out to a point. */
function rays(g: G, s: Stage, t: number, plain: boolean) {
  const on = life(t, CAPPED, CAPPED + 0.2, 1.7, 2.05);
  if (on <= 0) return;
  const c = { x: 0, y: -88 },
    out = easeOut(span(t, CAPPED, CAPPED + 0.34)),
    layers = plain ? [1] : [1, 0.84, 0.68, 0.52];
  for (const way of [-1, 1])
    for (const [a, wide, long] of [
      [-0.05, 5, 138],
      [0.16, 6.5, 118],
      [0.4, 7, 128],
      [0.66, 6, 96],
    ]) {
      const turn = a + 0.03 * Math.sin(t * 3 + a * 9),
        cos = Math.cos(turn) * way,
        sin = Math.sin(turn);
      g.fillStyle(0xffe08a, (plain ? 0.4 : 0.2) * on);
      for (const k of layers) {
        const l = long * out * k;
        g.fillTriangle(
          ...pair(s.at({ x: c.x - sin * wide * k, y: c.y + cos * wide * k })),
          ...pair(s.at({ x: c.x + sin * wide * k, y: c.y - cos * wide * k })),
          ...pair(s.at({ x: c.x + cos * l, y: c.y + sin * l })),
        );
      }
    }
}
const pair = (p: Pt) => [p.x, p.y] as const;

/** Sand it all comes out of, heaped along the foot. */
const HEAPS = [
  [-104, -3, 27, 9],
  [-68, 1, 26, 9],
  [70, 2, 25, 9],
  [102, -4, 27, 9],
  [-126, 0, 14, 6],
  [126, -1, 14, 6],
];
function sand(g: G, s: Stage, t: number, plain: boolean) {
  const up = pop(span(t, 0, 0.3));
  for (const [i, [x, y, w, h]] of HEAPS.entries()) {
    const shape = (k: number, dy: number) =>
      billow(w * k * up, h * k * up, i + 3, {
        n: plain ? 14 : 24,
        rough: 0.05,
      }).map((p) => s.at({ x: x + p.x, y: y + dy + p.y }));
    solidShape(g, shape(1, 0), SAND.base, SAND.ink, 1.4 * s.u);
    g.fillStyle(SAND.lit).fillPoints(shape(0.7, -h * 0.2 * up), true);
  }
  // A course that lands shakes some out.
  const n = plain ? 6 : 16;
  for (let i = 0; i < n; i++) {
    const c = i % COURSES,
      from = c * EVERY + SLIDE + 0.1 * hash(i),
      k = span(t, from, from + 0.4);
    if (k <= 0 || k >= 1) continue;
    const way = i % 2 ? 1 : -1,
      edge = down(way > 0 ? RIGHT : LEFT, course(c).foot),
      p = s.at({
        x: Math.max(-141, Math.min(141, edge.x + way * 16 * k)),
        y: Math.min(3, edge.y + 34 * k * k - 7 * k),
      });
    g.fillStyle(SAND.base, 1 - k * k).fillEllipse(
      p.x,
      p.y,
      5 * s.u,
      4 * s.u,
      8,
    );
  }
}

export const SUN_PYRAMID: DrawnEntrance = {
  length: LENGTH,
  still: 1.4,
  reach: { w: 292, h: 142, feet: 0.68 },
  draw(under, x, y, sc, t, _front, flat = 0.42, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      gone = smoothstep(2, 2.4, t),
      sink = 122 * gone,
      // What is left above the sand narrows to the middle as it sinks, so its
      // near edge draws back from the winner's feet, behind them.
      ground = aboveFloor(
        under,
        s.at({ x: 0, y: mix(4, -15, smoothstep(0, 0.45, gone)) }).y,
      ),
      low: Stage = { ...s, at: (p) => s.at({ x: p.x, y: p.y + sink }) },
      a = smoothstep(0, 0.14, t) * (1 - smoothstep(2.25, LENGTH, t)),
      grown = pop(span(t, 0.94, 1.18));
    softPool(
      under,
      s,
      { x: 0, y: 0, w: 196, flat },
      0xffc23a,
      0.5 * life(t, 0.1, LIT, 1.9, 2.3),
      plain ? 5 : 11,
    );
    rays(ground, low, t, plain);
    contactShadow(under, s, { x: 0, y: 1, w: 214 }, a * (1 - gone));
    for (let i = 0; i < COURSES; i++) drawCourse(ground, low, i, t, plain);
    inlay(ground, low, t, plain);
    cap(ground, low, t);
    light(ground, low, t, plain);
    sand(faded(under, a), s, t, plain);
    if (grown <= 0) return;
    for (const way of [-1, 1]) {
      const foot = { x: way * 98, y: 5 },
        lift = PALM * (1 - Math.min(1, grown)) + sink;
      contactShadow(
        under,
        s,
        { ...foot, w: 34 },
        0.8 * Math.min(1, grown) * (1 - gone),
      );
      drawDatePalm(
        aboveFloor(under, s.at({ x: 0, y: 7 }).y),
        (dx, dy) => s.at({ x: foot.x + way * dx, y: foot.y + dy + lift }),
        s.u,
        span(t, 1.02, 1.45),
        0.05 * Math.sin(t * 3.4 + way),
        plain,
      );
    }
  },
};
