import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, pop, span } from "../fx-timing";
import { seasonLook } from "./season";
import {
  cutStar,
  disc,
  contactShadow,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import type { DrawnVictory } from "./victory";

/**
 * Astral Carnival finale (a season's finale): a Ferris wheel stands up at
 * the winner's side. The season's stars fall onto the ends of its spokes,
 * and each lights the cabin that hangs there; then the lamps light one by
 * one along the line from its hub to a pole on the other side.
 *
 * Seconds: the wheel stands by 0.34, stars land 0.3–0.66, lamps 0.6–0.95; it
 * turns all the while, and fades 2.4–3.
 */
const LENGTH = 3;
const LOOK = seasonLook("astral");

const INK = 0x2b1f4d;
const STEEL = { shade: 0x5b45a6, base: 0x8a6fe0, lit: 0xc3b1ff };
const GOLD = { shade: 0xc07f2a, base: 0xf2b84b, lit: 0xffe9a8 };
const GLOW = 0xffe2a0;
const CREAM = 0xfff4fb;
const STAR = { ink: INK, lit: 0xfff9dc, shade: 0xffcf5c };
/** A cabin's paint: its tub and its roof, each with the side in shade. */
const PAINT = [
  { base: 0xff8cc4, shade: 0xd9609c },
  { base: 0xf6c453, shade: 0xc98a2c },
  { base: 0x7fd8e6, shade: 0x3f9db5 },
  { base: 0xb79bff, shade: 0x7f62d6 },
];

/** The wheel's hub, how far out its cabins hang, and the line it stands on. */
const HUB: Pt = { x: 76, y: -83 };
const RADIUS = 46;
const CABINS = 8;
const FOOT = -8;
/** The lamps' pole, on the other side. */
const POLE = { x: -108, top: -98 };
const LAMPS = 9;

/** When the star of a cabin sets out, and when it lands on it. */
const falls = (i: number) => {
  const from = 0.08 + ((i * 3) % CABINS) * 0.045;
  return [from, from + 0.24] as const;
};
const turnAt = (t: number) => 0.3 + 0.55 * t;
const spokeEnd = (i: number, t: number): Pt => {
  const a = turnAt(t) + (i / CABINS) * TAU;
  return {
    x: HUB.x + Math.cos(a) * RADIUS,
    y: HUB.y + Math.sin(a) * RADIUS,
  };
};

/** One leg of the stand, from the hub down to a foot on the floor. */
function leg(
  g: G,
  at: (p: Pt) => Pt,
  u: number,
  x: number,
  lit: boolean,
  a: number,
) {
  const from = at(HUB),
    to = at({ x: HUB.x + x, y: FOOT });
  g.lineStyle(8.4 * u, INK, a).lineBetween(from.x, from.y, to.x, to.y);
  g.lineStyle(5 * u, lit ? STEEL.base : STEEL.shade, a).lineBetween(
    from.x,
    from.y,
    to.x,
    to.y,
  );
  if (lit)
    g.lineStyle(1.6 * u, STEEL.lit, a).lineBetween(
      from.x - 1.2 * u,
      from.y,
      to.x - 1.2 * u,
      to.y,
    );
}

/** The rim, `r` out: ink, steel, and light along its upper left. */
function rim(
  g: G,
  at: (p: Pt) => Pt,
  u: number,
  r: number,
  w: number,
  a: number,
) {
  const arc = (from: number, to: number, n: number, k = r) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const b = mix(from, to, i / n);
      return at({ x: HUB.x + Math.cos(b) * k, y: HUB.y + Math.sin(b) * k });
    });
  g.lineStyle((w + 3) * u, INK, a).strokePoints(arc(0, TAU, 32), true, true);
  g.lineStyle(w * u, STEEL.base, a).strokePoints(arc(0, TAU, 32), true, true);
  g.lineStyle(w * 0.4 * u, STEEL.lit, a).strokePoints(
    arc(Math.PI * 0.95, Math.PI * 1.65, 12, r + w * 0.15),
  );
}

/** A cabin hanging from `p`: it stays upright, and swings a little. */
function cabin(
  g: G,
  s: Stage,
  p: Pt,
  i: number,
  t: number,
  lit: number,
  a: number,
) {
  const paint = PAINT[i % PAINT.length],
    swing = 0.09 * Math.sin(t * 3.1 + i * 1.7),
    at = (x: number, y: number) => s.at({ x: p.x + x - y * swing, y: p.y + y }),
    ink = 1.5 * s.u;
  // The tub, its window's dark, then the light of its star.
  solidShape(
    g,
    [
      at(-8.4, 9),
      at(8.4, 9),
      at(7, 17),
      at(3.4, 19.6),
      at(-3.4, 19.6),
      at(-7, 17),
    ],
    paint.base,
    INK,
    ink,
    a,
  );
  g.fillStyle(paint.shade, a).fillPoints(
    [at(2, 9), at(8.4, 9), at(7, 17), at(3.4, 19.6), at(1, 19.6)],
    true,
  );
  g.fillStyle(mixColour(0x3a2c74, GLOW, lit), a).fillPoints(
    [at(-6.6, 3.4), at(6.6, 3.4), at(6.6, 9.6), at(-6.6, 9.6)],
    true,
  );
  g.lineStyle(1.7 * s.u, INK, a);
  for (const x of [-7, 0, 7]) {
    const q = at(x, 3),
      r = at(x, 10);
    g.lineBetween(q.x, q.y, r.x, r.y);
  }
  solidShape(
    g,
    [at(-9.6, 4), at(-6, -2.4), at(0, -4.6), at(6, -2.4), at(9.6, 4)],
    CREAM,
    INK,
    ink,
    a,
  );
  g.fillStyle(paint.base, a).fillPoints(
    [at(-5, 4), at(-2.6, -3.4), at(2.6, -3.4), at(5, 4)],
    true,
  );
}

/** The line of lamps from the hub to the pole, sagging behind the winner. */
function lamps(
  g: G,
  s: Stage,
  t: number,
  up: number,
  a: number,
  plain: boolean,
) {
  const from = { x: HUB.x, y: HUB.y * up },
    to = { x: POLE.x, y: POLE.top * up + 5 },
    on = (k: number): Pt => ({
      x: mix(from.x, to.x, k),
      y:
        mix(from.y, to.y, k) +
        26 * up * 4 * k * (1 - k) +
        1.2 * Math.sin(t * 2.2 + k * 9),
    });
  g.lineStyle(2 * s.u, INK, a).strokePoints(
    Array.from({ length: 17 }, (_, i) => s.at(on(i / 16))),
  );
  for (let i = 0; i < LAMPS; i++) {
    const p = on((i + 0.75) / (LAMPS + 0.4)),
      lit =
        smoothstep(0, 0.12, t - 0.6 - i * 0.035) *
        (1 - smoothstep(2.25, 2.6, t + i * 0.02)),
      c = s.at({ x: p.x, y: p.y + 7 }),
      colour = [0xff9ccb, 0xffd97a, 0x9fe6f0][i % 3];
    if (lit > 0 && !plain)
      for (const [r, k] of [
        [13, 0.14],
        [9, 0.22],
      ])
        disc(g.fillStyle(colour, k * lit * a), c.x, c.y, r * s.u);
    disc(g.fillStyle(INK, a), c.x, c.y, 5.4 * s.u);
    disc(g.fillStyle(mixColour(0x6d5a9c, colour, lit), a), c.x, c.y, 4.1 * s.u);
    disc(
      g.fillStyle(0xffffff, mix(0.35, 0.95, lit) * a),
      c.x - 1.2 * s.u,
      c.y - 1.3 * s.u,
      1.5 * s.u,
    );
  }
}

/** The pole the line is tied to: a foot, a shaft, a star and two pennants. */
function pole(g: G, s: Stage, t: number, up: number, a: number) {
  const at = (x: number, y: number) => s.at({ x: POLE.x + x, y: y * up }),
    ink = 1.7 * s.u;
  solidShape(
    g,
    [at(-10, -6), at(10, -6), at(12, 1), at(-12, 1)],
    STEEL.shade,
    INK,
    ink,
    a,
  );
  g.fillStyle(STEEL.base, a).fillPoints(
    [at(-10, -6), at(10, -6), at(10.6, -3), at(-10.6, -3)],
    true,
  );
  const wave = (k: number) => 2.4 * Math.sin(t * 5 + k * 4) * k;
  for (const [y, paint] of [
    [-88, PAINT[0]],
    [-66, PAINT[1]],
  ] as const) {
    const flag = [
      at(-2, y - 7),
      at(-13, y - 5 + wave(0.6)),
      at(-25, y + 1 + wave(1)),
      at(-13, y + 5 + wave(0.6)),
      at(-2, y + 7),
    ];
    solidShape(g, flag, paint.base, INK, ink, a);
    g.fillStyle(paint.shade, a).fillPoints(
      [flag[2], flag[3], flag[4], at(-2, y + 1.5)],
      true,
    );
  }
  solidShape(
    g,
    [at(-2.6, POLE.top), at(2.6, POLE.top), at(3.2, -5), at(-3.2, -5)],
    GOLD.base,
    INK,
    ink,
    a,
  );
  g.fillStyle(GOLD.lit, a).fillPoints(
    [at(-2.6, POLE.top), at(-0.8, POLE.top), at(-1, -5), at(-3.2, -5)],
    true,
  );
  const top = at(0, POLE.top - 6);
  cutStar(g, top.x, top.y, 9 * s.u, STAR, a);
}

export const STAR_WHEEL: DrawnVictory = {
  length: LENGTH,
  still: 0.9,
  reach: { w: 280, h: 216, feet: 0.68 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    const s = stageAt(x, y, sc),
      a = Math.min(1, t * 9) * (1 - smoothstep(2.4, LENGTH, t)),
      up = pop(span(t, 0, 0.34)),
      steps = plain ? 4 : 8;
    if (a <= 0) return;
    /** It stands up from its feet. */
    const at = (p: Pt) =>
        s.at({
          x: HUB.x + (p.x - HUB.x) * mix(0.55, 1, up),
          y: FOOT + (p.y - FOOT) * up,
        }),
      /** Its light on the floor grows as its cabins light. */
      lit = smoothstep(0.35, 0.8, t);
    softPool(
      under,
      s,
      { x: HUB.x, y: FOOT + 5, w: 116, flat },
      INK,
      0.6 * a,
      steps,
    );
    softPool(
      under,
      s,
      { x: 0, y: 2, w: 236, flat },
      LOOK.accent,
      0.34 * a * lit,
      steps,
    );
    softPool(under, s, { x: POLE.x, y: 1, w: 46, flat }, INK, 0.5 * a, steps);
    contactShadow(under, s, { x: HUB.x, y: 0, w: 86 }, a);
    contactShadow(under, s, { x: POLE.x, y: 1, w: 24 }, a);
    lamps(under, s, t, up, a, plain);
    pole(under, s, t, up, a);
    // The far legs, the wheel, then the near legs over it.
    leg(under, at, s.u, -17, false, a);
    leg(under, at, s.u, 34, false, a);
    const spoke = (i: number, k: number) => {
      const p = spokeEnd(i, t);
      return at({ x: mix(HUB.x, p.x, k), y: mix(HUB.y, p.y, k) });
    };
    for (const [w, colour] of [
      [4.6, INK],
      [2, STEEL.lit],
    ]) {
      under.lineStyle(w * s.u, colour, a);
      for (let i = 0; i < CABINS; i++) {
        const p = spoke(i, 1),
          q = spoke(i, 0);
        under.lineBetween(p.x, p.y, q.x, q.y);
      }
    }
    rim(under, at, s.u, RADIUS * 0.56, 2, a);
    rim(under, at, s.u, RADIUS, 3.6, a);
    leg(under, at, s.u, -32, true, a);
    leg(under, at, s.u, 20, true, a);
    const hub = at(HUB);
    disc(under.fillStyle(INK, a), hub.x, hub.y, 11 * s.u);
    disc(under.fillStyle(GOLD.shade, a), hub.x, hub.y, 9.2 * s.u);
    disc(
      under.fillStyle(GOLD.base, a),
      hub.x - 0.8 * s.u,
      hub.y - s.u,
      7.8 * s.u,
    );
    cutStar(under, hub.x, hub.y, 8 * s.u, STAR, a, turnAt(t));
    // Its cabins, each lit by the star that falls on it.
    if (up > 0.4)
      for (let i = 0; i < CABINS; i++) {
        const p = spokeEnd(i, t),
          place = {
            x: HUB.x + (p.x - HUB.x) * mix(0.55, 1, up),
            y: FOOT + (p.y - FOOT) * up,
          },
          landed =
            smoothstep(0, 0.12, t - falls(i)[1]) *
            (1 - smoothstep(2.3, 2.7, t));
        cabin(under, s, place, i, t, landed, a);
      }
    for (let i = 0; i < CABINS; i++) {
      const [from, to] = falls(i),
        k = span(t, from, to);
      if (k <= 0) continue;
      const end = spokeEnd(i, Math.max(t, to)),
        far = (1 - k) * (74 + 18 * hash(i)),
        p = s.at({ x: end.x + far * 0.08, y: Math.max(-140, end.y - far) }),
        show = a * Math.min(1, k * 5);
      if (k < 1)
        under
          .fillStyle(LOOK.hot, 0.6 * show)
          .fillTriangle(
            p.x - 3 * s.u,
            p.y - 2 * s.u,
            p.x + 3 * s.u,
            p.y + 2 * s.u,
            p.x + 2.5 * s.u,
            p.y - 26 * s.u,
          );
      const size = 6.4 + 6 * Math.max(0, 1 - Math.abs(t - to) * 9);
      cutStar(under, p.x, p.y, size * s.u, STAR, show);
    }
    // The boards it stands on.
    const board = (x0: number, x1: number, y0: number, y1: number) =>
      [
        { x: x0 + 3, y: y0 },
        { x: x1 - 3, y: y0 },
        { x: x1, y: y1 },
        { x: x0, y: y1 },
      ].map((p) =>
        s.at({
          x: HUB.x + p.x * mix(0.55, 1, easeOut(span(t, 0, 0.25))),
          y: p.y,
        }),
      );
    solidShape(
      under,
      board(-44, 46, FOOT - 5, 0),
      STEEL.shade,
      INK,
      1.8 * s.u,
      a,
    );
    under
      .fillStyle(STEEL.base, a)
      .fillPoints(board(-43, 45, FOOT - 5, FOOT), true);
    under
      .fillStyle(STEEL.lit, a)
      .fillPoints(board(-42, 44, FOOT - 5, FOOT - 3.4), true);
  },
};
