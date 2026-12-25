import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, life, mix, pop, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import {
  curveAt,
  disc,
  limb,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * Firefall (Lumiwick): a sky lantern sinks in over the fighter's shoulder.
 * Its paper is folded out of glowing feathers: it opens like a flower round
 * its flame, and the feathers come off one by one and rock down to the
 * floor on both sides, where each glows out as an ember.
 *
 * Seconds: hangs there from 0.4, opens 0.55–0.85, the feathers leave from
 * 0.9 and are down by 1.75, the last ember out at 2.35.
 */
const LENGTH = 2.4;
const LINE = -4;
/** Drawn a little larger than it shows, to keep to a Rare's room. */
const SIZE = 0.846;
const INK = 0x8a2a10;
const FEATHER = {
  base: 0xff8a2e,
  lit: 0xffd25a,
  tip: 0xfff1b8,
  shade: 0xe0561c,
};
const BRASS = { ink: 0x4a2414, base: 0xb87333, lit: 0xf0bb6a };
const FLAME = [0xff7a22, 0xffc93c, 0xfffbe0];
/** Where the lantern hangs: the rim its feathers are held in. */
const HANGS = { x: -53, y: -52 };
const OPENS = 0.55;

/**
 * The feathers, back ones first: `u` round the lantern, -1 left, 1 right;
 * where each comes to lie, apart from the others, and `turn`, the way its
 * tip points there, seen from above.
 */
const PETALS = [
  { u: -0.55, back: 1, to: { x: -30, y: 14 }, turn: 2.75, at: 1.2 },
  { u: 0.55, back: 1, to: { x: 46, y: 22 }, turn: 0.6, at: 1.08 },
  { u: -1, back: 0, to: { x: -70, y: 5 }, turn: -2.6, at: 0.92 },
  { u: 1, back: 0, to: { x: 65, y: 6 }, turn: -0.6, at: 0.96 },
  { u: -0.34, back: 0, to: { x: -56, y: 23.5 }, turn: 1.3, at: 1.14 },
  { u: 0.34, back: 0, to: { x: 4, y: 25.8 }, turn: -0.2, at: 1.02 },
];

function lanternAt(t: number): Pt {
  const k = easeOut(span(t, 0, 0.42));
  return {
    x: HANGS.x - 8 * (1 - k) * Math.cos(t * 5) + 1.6 * Math.sin(t * 5),
    y: HANGS.y - 72 * (1 - k) + 1.4 * Math.sin(t * 6),
  };
}

/** A feather along `line`, quill end first: vane, lit half, barbs, shaft. */
function feather(
  g: G,
  s: Stage,
  line: Pt[],
  wide: number,
  a: number,
  shadeRight: boolean,
  plain: boolean,
  /** 0: a broad petal of the lantern; 1: a slim plume on a bare quill. */
  slim = 0,
  /** How its edge glows, as an ember's does, 0 to 1. */
  ember = 0,
) {
  const petal = (k: number) =>
      Math.min(1, 0.16 + 2.1 * k) * (1 - k ** 3.2) ** 0.75,
    // Widest past its middle, notched where barbs part, with a point.
    plume = (k: number) =>
      0.9 *
      smoothstep(0.16, 0.5, k) *
      (1 - k ** 4) *
      (1 - 0.3 * Math.max(0, Math.sin(k * 26)) ** 6),
    half = (k: number) => wide * mix(petal(k), plume(k), slim) + 0.45,
    out = limb(line, half, plain ? 10 : 18).map(s.at),
    cut = (from: number, to: number, w: number) =>
      limb(
        Array.from({ length: 5 }, (_, i) =>
          curveAt(line, mix(from, to, i / 4)),
        ),
        (k) => half(mix(from, to, k)) * w,
        plain ? 5 : 8,
      ).map(s.at);
  if (ember > 0)
    g.lineStyle(6 * s.u, FLAME[0], 0.32 * ember * a).strokePoints(out, true);
  solidShape(g, out, FEATHER.base, INK, 1.6 * s.u, a);
  if (ember > 0)
    g.lineStyle(1.7 * s.u, FLAME[1], ember * a).strokePoints(out, true);
  g.fillStyle(FEATHER.lit, a).fillPoints(cut(0.4, 0.985, 0.8), true);
  g.fillStyle(FEATHER.tip, a).fillPoints(cut(0.68, 0.975, 0.62), true);
  // One side of the shaft is in shade.
  const n = 6,
    mid = Array.from({ length: n + 1 }, (_, i) =>
      curveAt(line, (i / n) * 0.94),
    ),
    rim = Array.from({ length: n + 1 }, (_, i) => {
      const k = (i / n) * 0.94,
        p = curveAt(line, k),
        q = curveAt(line, Math.min(1, k + 0.03)),
        l = Math.hypot(q.x - p.x, q.y - p.y) || 1,
        w = half(k) * (shadeRight ? -1 : 1);
      return { x: p.x + ((q.y - p.y) / l) * w, y: p.y - ((q.x - p.x) / l) * w };
    });
  g.fillStyle(FEATHER.shade, 0.42 * a).fillPoints(
    [...mid, ...rim.reverse()].map(s.at),
    true,
  );
  if (!plain)
    // Two splits in the vane, where barbs part.
    for (const [k, way] of [
      [0.46, 1],
      [0.66, -1],
    ]) {
      const p = curveAt(line, k),
        q = curveAt(line, k + 0.09),
        l = Math.hypot(q.x - p.x, q.y - p.y) || 1,
        w = half(k + 0.05) * way;
      g.lineStyle(1.1 * s.u, INK, 0.75 * a).strokePoints(
        [
          {
            x: mix(p.x, q.x, 0.3) + ((q.y - p.y) / l) * w * 0.35,
            y: mix(p.y, q.y, 0.3) - ((q.x - p.x) / l) * w * 0.35,
          },
          { x: q.x + ((q.y - p.y) / l) * w, y: q.y - ((q.x - p.x) / l) * w },
        ].map(s.at),
      );
    }
  g.lineStyle(1.3 * s.u, INK, 0.85 * a).strokePoints(mid.map(s.at));
}

/** A petal's line from the rim: shut into the lantern, then laid open. */
function petalLine(o: (typeof PETALS)[number], open: number): Pt[] {
  const { u, back } = o,
    shut: Pt[] = [
      { x: u * 7, y: 0 },
      { x: u * 19, y: -11 },
      { x: u * 20, y: -26 },
      { x: u * 7, y: -41 },
    ],
    wide: Pt[] = [
      { x: u * 7, y: 0 },
      { x: u * 22, y: -12 - 6 * back },
      { x: u * 34, y: -20 - 12 * back },
      { x: u * 42, y: -22 - 21 * back - 4 * (1 - Math.abs(u)) },
    ];
  return shut.map((p, i) => ({
    x: mix(p.x, wide[i].x, open),
    y: mix(p.y, wide[i].y, open),
  }));
}

function flame(g: G, s: Stage, c: Pt, t: number, a: number) {
  for (const [i, tone] of FLAME.entries()) {
    const h = [27, 19, 10][i] * (1 + 0.09 * Math.sin(t * 23 + i)),
      w = [8.4, 5.6, 3][i],
      sway = 1.8 * Math.sin(t * 13);
    g.fillStyle(tone, a * [0.9, 1, 1][i]).fillPoints(
      limb(
        [
          { x: c.x, y: c.y + 1 },
          { x: c.x - sway * 0.4, y: c.y - h * 0.4 },
          { x: c.x + sway, y: c.y - h },
        ],
        (k) => w * Math.sqrt(Math.min(1, k * 5 + 0.15)) * (1 - k ** 1.5) + 0.2,
        9,
      ).map(s.at),
      true,
    );
  }
}

/** The brass rim the feathers stand in, its bowl and tassel. */
function rim(g: G, s: Stage, c: Pt, t: number, a: number) {
  const sway = 2.4 * Math.sin(t * 5 + 1);
  g.lineStyle(3 * s.u, BRASS.ink, a).strokePoints(
    [
      { x: c.x, y: c.y + 7 },
      { x: c.x + sway * 0.5, y: c.y + 14 },
    ].map(s.at),
  );
  solidShape(
    g,
    [
      { x: c.x - 2 + sway * 0.5, y: c.y + 13 },
      { x: c.x + 2 + sway * 0.5, y: c.y + 13 },
      { x: c.x + 3.6 + sway, y: c.y + 23 },
      { x: c.x - 3.6 + sway, y: c.y + 23 },
    ].map(s.at),
    FEATHER.shade,
    INK,
    1.3 * s.u,
    a,
  );
  solidShape(
    g,
    [
      { x: c.x - 11, y: c.y - 2 },
      { x: c.x + 11, y: c.y - 2 },
      { x: c.x + 6.5, y: c.y + 7 },
      { x: c.x - 6.5, y: c.y + 7 },
    ].map(s.at),
    BRASS.base,
    BRASS.ink,
    1.6 * s.u,
    a,
  );
  g.fillStyle(BRASS.lit, a).fillPoints(
    [
      { x: c.x - 9.5, y: c.y - 0.6 },
      { x: c.x + 2, y: c.y - 0.6 },
      { x: c.x + 1, y: c.y + 1.8 },
      { x: c.x - 8.2, y: c.y + 1.8 },
    ].map(s.at),
    true,
  );
}

/** The cap that held the feathers shut; it tips off and is gone. */
function cap(g: G, s: Stage, c: Pt, t: number) {
  const k = span(t, OPENS, OPENS + 0.34),
    a = 1 - smoothstep(0.35, 1, k),
    at = { x: c.x - 12 * k, y: c.y - 41 - 14 * Math.sin(Math.PI * 0.72 * k) },
    lean = -1.5 * k;
  if (a <= 0) return;
  const p = (x: number, y: number) =>
    s.at({
      x: at.x + x * Math.cos(lean) - y * Math.sin(lean),
      y: at.y + x * Math.sin(lean) + y * Math.cos(lean),
    });
  g.lineStyle(2 * s.u, BRASS.ink, a).strokePoints(
    Array.from({ length: 9 }, (_, i) => {
      const q = Math.PI + (i / 8) * Math.PI;
      return p(Math.cos(q) * 4, -4 + Math.sin(q) * 6);
    }),
  );
  solidShape(
    g,
    [p(-9, 3), p(-6, -4), p(6, -4), p(9, 3)],
    BRASS.base,
    BRASS.ink,
    1.6 * s.u,
    a,
  );
  g.fillStyle(BRASS.lit, a).fillPoints(
    [p(-6.6, 0.6), p(-5, -3), p(0, -3), p(0, 0.6)],
    true,
  );
}

/** A feather on its way down: it rocks from side to side as it sinks. */
function falling(o: (typeof PETALS)[number], t: number) {
  const k = span(t, o.at, o.at + 0.62 + 0.06 * Math.abs(o.u)),
    from = lanternAt(o.at),
    swing = Math.sin(k * TAU * 1.25 + (o.u < 0 ? Math.PI : 0)),
    mid = {
      x:
        mix(from.x + o.u * 13, o.to.x, smoothstep(0, 1, k)) +
        8 * swing * (1 - k),
      y:
        mix(from.y - 14, o.to.y - 2, k ** 1.15) + 5 * Math.abs(swing) * (1 - k),
    },
    // From how it stood in the lantern to nearly flat on the floor.
    lean =
      mix(o.u * 1.05, (o.u < 0 ? -1 : 1) * 1.42, Math.min(1, k * 1.4)) +
      0.5 * swing * (1 - k) * Math.min(1, k * 6);
  return { k, mid, lean };
}

function fallingFeather(
  under: G,
  front: G,
  s: Stage,
  o: (typeof PETALS)[number],
  i: number,
  t: number,
  flat: number,
  plain: boolean,
) {
  const { k, mid, lean } = falling(o, t),
    // In the air behind the fighter, on the floor in front of its feet.
    g = k < 0.96 ? under : front,
    // They lie till the last is down, then all glow out together.
    burn = span(t, 1.9, 2.32),
    a = 1 - smoothstep(0.25, 1, burn);
  if (a <= 0) return;
  const slim = Math.min(1, k * 4),
    // It settles from how it hung in the air to its own way on the floor.
    lies = smoothstep(0.55, 1, k),
    deep = Math.max(0.5, flat),
    long = mix(mix(42, 46, slim), 34, lies),
    along = (e: number, bow: number): Pt => ({
      x:
        mid.x +
        mix(Math.sin(lean), Math.cos(o.turn), lies) * e +
        mix(Math.cos(lean), -Math.sin(o.turn), lies) * bow,
      y:
        mid.y +
        mix(-Math.cos(lean), Math.sin(o.turn) * deep, lies) * e +
        mix(Math.sin(lean), Math.cos(o.turn) * deep, lies) * bow,
    }),
    curl = 3.4 * (o.u < 0 ? -1 : 1);
  softPool(
    g,
    s,
    { x: mid.x, y: mix(LINE + 6, o.to.y, k), w: 40, flat },
    FEATHER.lit,
    0.55 * k * a,
    plain ? 3 : 5,
  );
  const f = s.at({ x: mid.x, y: mix(LINE + 6, o.to.y + 1.5, k) });
  g.fillStyle(0x17132b, 0.24 * k * a).fillEllipse(
    f.x,
    f.y,
    30 * s.u,
    9 * s.u,
    16,
  );
  feather(
    g,
    s,
    [along(-long / 2, 0), along(-6, curl), along(8, curl), along(long / 2, 0)],
    mix(mix(8.6, 7, slim), 6.2, lies),
    a,
    o.u > 0,
    plain,
    slim,
    lies * (0.75 + 0.25 * Math.sin(t * 7 + i * 2)),
  );
  if (burn <= 0 || plain) return;
  // It glows out: embers lift off the vane.
  for (let j = 0; j < 4; j++) {
    const e = span(burn, j * 0.12, 0.6 + j * 0.12),
      p = s.at({
        x: along(mix(-14, 16, hash(i * 7 + j)), 0).x + 3 * Math.sin(t * 6 + j),
        y: mid.y - 24 * e,
      });
    if (e > 0 && e < 1)
      disc(
        under.fillStyle(j % 2 ? FLAME[1] : FLAME[0], Math.sin(Math.PI * e)),
        p.x,
        p.y,
        mix(1.2, 2, hash(j + i)) * s.u,
      );
  }
}

export const FEATHER_LANTERN: DrawnEntrance = {
  length: LENGTH,
  still: 0.88,
  reach: { w: 184, h: 186, feet: 0.731 },
  draw(
    under,
    x,
    y,
    sc,
    t,
    front = under,
    flat = BATTLE_GROUND_FLAT,
    plain = false,
  ) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc, SIZE),
      c = lanternAt(t),
      open = pop(span(t, OPENS, OPENS + 0.3)),
      a = Math.min(1, t / 0.12),
      out = 1 - smoothstep(1.5, 1.85, t),
      local: Stage = { ...s, at: (p) => s.at({ x: c.x + p.x, y: c.y + p.y }) };
    softPool(
      under,
      s,
      { x: c.x, y: LINE + 5, w: 78 + 8 * open, flat },
      FEATHER.lit,
      0.6 * a * out,
      plain ? 4 : 8,
    );
    // Its light in the air, no edge to it.
    const glow = s.at({ x: c.x, y: c.y - 18 }),
      bright = a * out * (1 + 0.8 * life(t, 0.55, 0.75, 0.9, 1.2)),
      rings = plain ? 3 : 8;
    for (let i = 0; i < rings; i++)
      disc(
        under.fillStyle(FEATHER.lit, (0.26 / rings) * bright),
        glow.x,
        glow.y,
        mix(42, 12, i / rings) * s.u,
      );
    const held = (back: number) =>
      PETALS.filter((o) => o.back === back && t < o.at).forEach((o) =>
        feather(under, local, petalLine(o, open), 8.6, a, o.u > 0, plain),
      );
    held(1);
    if (out > 0) flame(under, s, { x: c.x, y: c.y - 2 }, t, a * out);
    held(0);
    if (out > 0) rim(under, s, c, t, a * out);
    if (t < OPENS + 0.34) cap(under, s, c, t);
    for (const [i, o] of PETALS.entries())
      if (t >= o.at) fallingFeather(under, front, s, o, i, t, flat, plain);
  },
};
