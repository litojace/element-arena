import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import {
  contactShadow,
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

const SMOKE = { shade: 0x7c86a2, base: 0xb0b9cd, lit: 0xf3f6fb };
const SHADE = 0x17132b;
const LEAF = { ink: 0x1f4a1c, base: 0x5fbf4a, lit: 0xb5ec7e, shade: 0x3a8f34 };
const BARK = { ink: 0x3a2112, shade: 0x70401f, base: 0x9a5f33, lit: 0xc98d55 };
const WOOD = { ring: 0xc98f4e, face: 0xf3d29a, core: 0xe0b06c };
const BAND = { ink: 0x5b0f22, base: 0xe83a51, shade: 0xa81c3c, lit: 0xff8d90 };
const IRON = { ink: 0x14161f, base: 0x3a4052, lit: 0x8c96ae };

interface Puff {
  x: number;
  y: number;
  r: number;
}
/** One outline round all the puffs, as seen from (cx, cy). */
function cloudEdge(
  puffs: Puff[],
  cx: number,
  cy: number,
  grow: number,
  n: number,
): Pt[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU,
      ux = Math.cos(a),
      uy = Math.sin(a);
    let far = 2;
    for (const p of puffs) {
      const dx = p.x - cx,
        dy = p.y - cy,
        along = dx * ux + dy * uy,
        off = dx * uy - dy * ux,
        r = p.r + grow,
        deep = r * r - off * off;
      if (deep > 0) far = Math.max(far, along + Math.sqrt(deep));
    }
    return { x: cx + ux * far, y: cy + uy * far };
  });
}
/** The same for a long low roll: its outline over and under, along x. */
function rollEdge(puffs: Puff[], grow: number, n: number): Pt[] {
  const x0 = Math.min(...puffs.map((p) => p.x - p.r)) - grow,
    x1 = Math.max(...puffs.map((p) => p.x + p.r)) + grow,
    cut = Array.from({ length: n }, (_, i) => {
      const x = mix(x0, x1, 0.5 - 0.5 * Math.cos((i / (n - 1)) * Math.PI));
      let top = Infinity,
        low = -Infinity;
      for (const p of puffs) {
        const deep = (p.r + grow) ** 2 - (x - p.x) ** 2;
        if (deep < 0) continue;
        top = Math.min(top, p.y - Math.sqrt(deep));
        low = Math.max(low, p.y + Math.sqrt(deep) * 0.55);
      }
      return { x, top, low };
    }).filter((c) => c.low > c.top);
  return [
    ...cut.map(({ x, top }) => ({ x, y: top })),
    ...cut.map(({ x, low }) => ({ x, y: low })).reverse(),
  ];
}
/**
 * Smoke: a few round swells that run into each other, lit from the upper
 * left, thin and see-through at the rim. No outline: smoke has none.
 */
function smoke(
  g: G,
  s: Stage,
  puffs: Puff[],
  c: Pt | undefined,
  a: number,
  plain: boolean,
) {
  if (a <= 0 || !puffs.length) return;
  const n = plain ? 50 : 66,
    // A heap is seen from its middle `c`; a long roll has none.
    edge = (ps: Puff[], grow: number) =>
      c ? cloudEdge(ps, c.x, c.y, grow, n) : rollEdge(ps, grow, n >> 1),
    body = (grow: number, share: number, tone: number, by: number, lift = 0) =>
      g.fillStyle(tone, share * a).fillPoints(
        edge(
          puffs.map((p) => ({
            x: p.x - p.r * lift * 0.5,
            y: p.y - p.r * lift,
            r: p.r * by,
          })),
          grow,
        ).map(s.at),
        true,
      );
  for (const [grow, share] of plain
    ? [[3, 0.3]]
    : [
        [5.5, 0.14],
        [3.4, 0.22],
        [1.5, 0.34],
      ])
    body(grow, share, SMOKE.shade, 1);
  body(0, 0.8, SMOKE.shade, 0.97);
  body(0, 0.7, SMOKE.base, 0.9, 0.1);
  // The light on each swell, in soft steps toward the upper left.
  for (const p of puffs.filter((q) => q.r > 6.8).sort((x, y) => x.y - y.y))
    for (const [by, share] of plain
      ? [[0.62, 0.42]]
      : [
          [0.8, 0.24],
          [0.6, 0.28],
          [0.38, 0.34],
        ]) {
      const q = s.at({
        x: p.x - p.r * (1 - by) * 0.55,
        y: p.y - p.r * (1 - by) * 0.85,
      });
      g.fillStyle(SMOKE.lit, share * a).fillEllipse(
        q.x,
        q.y,
        p.r * 2 * by * s.u,
        p.r * 1.8 * by * s.u,
        18,
      );
    }
}

const BURST = 0.24;
/** Where the bomb goes off, at the fighter's side. */
const AT = { x: -48, y: 0 };
/** The swells: where each stands once the bomb has gone off, and its size. */
const BACK: Puff[] = [
  { x: 6, y: -16, r: 27 },
  { x: -34, y: -14, r: 21 },
  { x: 41, y: -13, r: 17 },
  { x: -14, y: -47, r: 27 },
  { x: 25, y: -42, r: 21 },
  { x: 9, y: -70, r: 17 },
  { x: -55, y: -8, r: 11 },
];
/** The low roll of it in front of the feet, no higher than a shin. */
const FRONT: Puff[] = [
  { x: -44, y: 8, r: 6 },
  { x: -29, y: 10.5, r: 12 },
  { x: -10, y: 14.5, r: 8 },
  { x: 14, y: 12, r: 13 },
  { x: 33, y: 14, r: 7.5 },
  { x: 45, y: 11, r: 4.5 },
];
/** They roll out of the burst, then the wind leans on them and thins them. */
function puffsAt(t: number, wind: number): Puff[] {
  const k = smoothstep(0, 1, wind),
    keep = 1 - 0.4 * k;
  return BACK.map((p, i) => {
    const out = easeOut(span(t, BURST + 0.012 * i, BURST + 0.3 + 0.03 * i)),
      // Each turns over slowly as it rolls.
      roll = t * 2.4 + i * 1.9;
    return {
      x:
        mix(AT.x, p.x * keep, out) +
        1.6 * Math.cos(roll) +
        (10 + 16 * (-p.y / 70)) * k,
      y: mix(AT.y - 8, p.y * keep, out) + 1.6 * Math.sin(roll) - 14 * k,
      // The outer ones go first.
      r:
        p.r *
        mix(0.3, 1, out) *
        (1 - k * mix(0.3, 0.62, Math.min(1, Math.hypot(p.x, p.y + 25) / 60))),
    };
  });
}
/** Wisps the wind pulls off it, each a few faint swells of its own. */
function wisps(g: G, s: Stage, t: number, plain: boolean) {
  for (let i = 0; i < 3; i++) {
    const k = span(t, 0.85 + 0.14 * i, 1.5 + 0.14 * i);
    if (k <= 0 || k >= 1) continue;
    const c = { x: mix(18, 46, easeOut(k)), y: -[74, 26, 52][i] - 9 * k },
      r = mix(8, 11, k) * [1, 1.1, 0.8][i];
    smoke(
      g,
      s,
      [
        { x: c.x - r * 0.8, y: c.y + 1, r: r * 0.7 },
        { x: c.x, y: c.y - r * 0.25, r },
        { x: c.x + r * 0.95, y: c.y + 2, r: r * 0.55 },
      ],
      c,
      0.6 * Math.min(1, k * 4) * (1 - smoothstep(0.3, 1, k)),
      plain,
    );
  }
}
/** The burst: one short flash where the bomb lay. */
function flash(g: G, s: Stage, t: number) {
  const k = span(t, BURST - 0.02, BURST + 0.17);
  if (k <= 0 || k >= 1) return;
  const p = s.at({ x: AT.x, y: -9 }),
    a = Math.min(1, k * 5) * (1 - k),
    r = mix(10, 30, easeOut(k)) * s.u;
  for (const [by, share, tone] of [
    [1.5, 0.1, 0xffb347],
    [1.3, 0.13, 0xffb347],
    [1.12, 0.18, 0xffc865],
    [0.94, 0.26, 0xffd98a],
    [0.76, 0.4, 0xffeab8],
    [0.56, 0.8, 0xfff8dc],
  ])
    disc(g.fillStyle(tone, share * a), p.x, p.y, r * by);
}

function leaf(
  g: G,
  s: Stage,
  p: Pt,
  turn: number,
  flip: number,
  size: number,
  a: number,
) {
  if (a <= 0) return;
  const cos = Math.cos(turn),
    sin = Math.sin(turn),
    at = (x: number, y: number) => {
      const yy = y * flip;
      return s.at({
        x: p.x + (x * cos - yy * sin) * size,
        y: p.y + (x * sin + yy * cos) * size,
      });
    },
    half = (way: number) => [
      at(-6, 0),
      at(-3, 2.6 * way),
      at(1, 3 * way),
      at(4.5, 1.6 * way),
      at(7.5, 0),
    ];
  solidShape(
    g,
    [...half(1), ...half(-1).reverse().slice(1, -1)],
    LEAF.base,
    LEAF.ink,
    1.2 * s.u,
    a,
  );
  g.fillStyle(LEAF.shade, a).fillPoints(half(1), true);
  g.lineStyle(0.9 * s.u, LEAF.lit, a).strokePoints([at(-8.5, 0.6), at(6, 0)]);
}
function leaves(g: G, s: Stage, t: number, plain: boolean) {
  const n = plain ? 4 : 7;
  for (let i = 0; i < n; i++) {
    const born = BURST + 0.12 + 0.045 * i,
      k = span(t, born, born + mix(1.15, 1.5, hash(i + 3)));
    if (k <= 0 || k >= 1) continue;
    const a = i * 2.1 + t * mix(5.2, 6.6, hash(i)),
      wide = mix(38, 54, easeOut(Math.min(1, k * 2))),
      wind = smoothstep(0.42, 1, k),
      p = {
        x: Math.cos(a) * wide * (1 - 0.5 * wind) + 34 * wind,
        y: -mix(16, 82, hash(i + 21)) + Math.sin(a) * 9 - 10 * wind,
      };
    leaf(
      g,
      s,
      p,
      a * 1.4,
      0.35 + 0.65 * Math.abs(Math.sin(t * 6 + i)),
      mix(0.8, 1.15, hash(i + 8)),
      Math.min(1, k * 9) * (1 - smoothstep(0.82, 1, k)),
    );
  }
}

/** The bomb: a round iron ball, its fuse sparking, in one bounce. */
function bomb(g: G, s: Stage, t: number) {
  if (t >= BURST + 0.02) return;
  const k = span(t, 0, 0.13),
    hop = span(t, 0.13, BURST),
    p = {
      x: AT.x + mix(-16, -5, k) + 5 * hop,
      y: -8 - (k < 1 ? 62 * (1 - k ** 1.6) : 11 * Math.sin(Math.PI * hop)),
    },
    c = s.at(p),
    r = 8 * s.u;
  contactShadow(g, s, { x: p.x, y: -1, w: 15 }, 0.3 + 0.7 * k);
  const tip = { x: p.x + 7, y: p.y - 15 };
  g.lineStyle(2.4 * s.u, 0xc9a06a).strokePoints(
    [{ x: p.x + 2, y: p.y - 7 }, { x: p.x + 2.5, y: p.y - 12 }, tip].map(s.at),
  );
  disc(g.fillStyle(IRON.ink), c.x, c.y, r + 1.6 * s.u);
  disc(g.fillStyle(IRON.base), c.x, c.y, r);
  g.fillStyle(IRON.lit).fillEllipse(
    c.x - r * 0.35,
    c.y - r * 0.4,
    r * 0.8,
    r * 0.55,
    12,
  );
  const f = s.at(tip);
  disc(g.fillStyle(0xff8a2a, 0.9), f.x, f.y, 4.4 * s.u);
  disc(g.fillStyle(0xfff0a8), f.x, f.y, 2.5 * s.u);
}

const LOG = { x: -41, y: -3, r: 12.5, high: 44, down: 1.28, flat: 1.52 };
/** The log's middle on the floor, as it lies. */
const LYING = LOG.x - LOG.r - LOG.high / 2;
/** How far it has toppled (0 upright, 1 flat), with a wobble before it. */
function lean(t: number) {
  const wob = 0.13 * Math.sin((t - 0.75) * 15) * span(t, 0.75, 1.2),
    k = span(t, LOG.down, LOG.flat) ** 2.2,
    hop = 0.05 * Math.sin(span(t, LOG.flat, LOG.flat + 0.16) * Math.PI);
  return t < LOG.down
    ? wob * (1 - span(t, LOG.down - 0.08, LOG.down))
    : k - hop;
}
function log(g: G, s: Stage, t: number, plain: boolean) {
  const tip = (lean(t) * Math.PI) / 2,
    cos = Math.cos(tip),
    sin = Math.sin(tip),
    { r, high } = LOG,
    way = tip >= 0 ? -1 : 1,
    // It turns over the edge it leans to.
    at = (x: number, up: number) => {
      const dx = x - way * r;
      return s.at({
        x: LOG.x + way * r + dx * cos - up * sin,
        y: LOG.y - up * cos - dx * sin,
      });
    },
    ring = (up: number, w: number, h: number, a0: number, a1: number, n = 10) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const a = mix(a0, a1, i / n);
        return at(Math.cos(a) * w, up - Math.sin(a) * h);
      }),
    deep = 4.4;
  contactShadow(
    g,
    s,
    {
      x: LOG.x + (way * r - high / 2) * Math.max(0, sin),
      y: LOG.y + 1,
      w: mix(26, 50, Math.max(0, sin)),
    },
    1,
  );
  // A stub of a branch on its right.
  solidShape(
    g,
    limb(
      [at(r - 3, 27), at(r + 4, 31), at(r + 7, 37)],
      (k) => (3.8 - k) * s.u,
      4,
    ),
    BARK.base,
    BARK.ink,
    1.7 * s.u,
  );
  const nub = at(r + 7, 37);
  disc(g.fillStyle(WOOD.face), nub.x, nub.y, 2.5 * s.u);
  solidShape(
    g,
    [...ring(high, r, deep, Math.PI, TAU), ...ring(0, r + 1, deep, 0, Math.PI)],
    BARK.base,
    BARK.ink,
    2 * s.u,
  );
  g.fillStyle(BARK.lit).fillPoints(
    [at(-r + 1, high - 2), at(-r + 6, high - 3.5), at(-r + 5, -3), at(-r, -1)],
    true,
  );
  g.fillStyle(BARK.shade).fillPoints(
    [
      at(r - 6, high - 3.5),
      at(r - 0.4, high - 1),
      at(r + 0.6, -1),
      at(r - 6, -3.6),
    ],
    true,
  );
  if (!plain)
    for (const [x, y0, y1] of [
      [-3, 40, 27],
      [2.5, 22, 8],
      [-4.5, 14, 3],
      [4, 43, 37],
    ])
      g.lineStyle(1.3 * s.u, BARK.ink, 0.75).strokePoints([
        at(x, y0),
        at(x + 1.2, (y0 + y1) / 2),
        at(x, y1),
      ]);
  // The headband it is wearing, tied at its back.
  const tie = (sway: number, drop: number) => {
    const line = [
      at(r - 1, 35),
      at(r + 9 + sway, 34 - drop * 0.3),
      at(r + 17 + sway, 30 - drop),
    ];
    solidShape(
      g,
      limb(line, (k) => mix(1.8, 3.2, k) * s.u, 5),
      BAND.base,
      BAND.ink,
      1.3 * s.u,
    );
  };
  tie(1.4 * Math.sin(t * 9), 6);
  tie(1.4 * Math.sin(t * 9 + 1), 0);
  solidShape(
    g,
    [
      ...ring(39, r + 0.6, deep, Math.PI, TAU),
      ...ring(31, r + 0.6, deep, 0, -Math.PI),
    ],
    BAND.base,
    BAND.ink,
    1.3 * s.u,
  );
  g.fillStyle(BAND.shade).fillPoints(
    [at(r - 6, 35.5), at(r + 0.4, 38), at(r + 0.4, 30.5), at(r - 6, 27)],
    true,
  );
  // Its cut top, with rings.
  const face = (k: number, tone: number) =>
    g
      .fillStyle(tone)
      .fillPoints(ring(high, r * k, deep * k, 0, TAU, plain ? 14 : 20), true);
  face(1.14, BARK.ink);
  face(1, WOOD.ring);
  face(0.86, WOOD.face);
  if (!plain) {
    face(0.6, WOOD.core);
    face(0.46, WOOD.face);
  }
  face(0.18, WOOD.ring);
}

/** By when the last puff covers the whole log, which is gone behind it. */
const HIDDEN = 2.08;
/** The puff that swallows the fallen log, then thins out. */
function lastPuff(g: G, s: Stage, t: number, plain: boolean) {
  const out = easeOut(span(t, 1.78, 2.04)),
    thin = smoothstep(2.08, 2.43, t);
  if (out <= 0 || thin >= 1) return;
  smoke(
    g,
    s,
    [
      { x: LYING - 15, y: -12, r: 13 },
      { x: LYING - 2, y: -31, r: 22 },
      { x: LYING + 15, y: -17, r: 17 },
      { x: LYING + 30, y: -9, r: 10 },
    ].map((p, i) => ({
      x: mix(LYING, p.x, out) + 8 * thin,
      y: mix(-8, p.y, out) - 7 * thin,
      r: p.r * mix(0.3, 1, out) * (1 - 0.3 * thin) + Math.sin(t * 5 + i),
    })),
    { x: LYING + 2 + 8 * thin, y: -16 - 7 * thin },
    1 - thin,
    plain,
  );
}

const LENGTH = 2.45;
/** Drawn a little larger than it shows, to keep to a Rare's room. */
const SIZE = 0.875;
export const SMOKE_BOMB: DrawnEntrance = {
  length: LENGTH,
  still: 1.12,
  reach: { w: 190, h: 160, feet: 0.63 },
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
      steps = plain ? 4 : 8,
      wind = span(t, 0.58, 1.45),
      thick = 1 - smoothstep(0.8, 1.45, t);
    bomb(under, s, t);
    if (t < BURST - 0.02) return;
    const out = easeOut(span(t, BURST, BURST + 0.34));
    softPool(
      under,
      s,
      { x: mix(AT.x, 0, out) + 8 * wind, y: 2, w: 118 * out, flat },
      SHADE,
      0.36 * thick,
      steps,
    );
    if (t > 0.42 && t < HIDDEN) {
      const over = Math.max(0, Math.sin((lean(t) * Math.PI) / 2));
      softPool(
        under,
        s,
        { x: mix(LOG.x, LYING, over), y: 0, w: mix(44, 54, over), flat },
        SHADE,
        0.4,
        steps,
      );
      log(under, s, t, plain);
    }
    smoke(
      under,
      s,
      puffsAt(t, wind),
      {
        x: mix(AT.x, 0, out) + 18 * smoothstep(0, 1, wind),
        y: -24 - 10 * wind,
      },
      thick,
      plain,
    );
    if (!plain) wisps(under, s, t, plain);
    lastPuff(under, s, t, plain);
    flash(under, s, t);
    leaves(under, s, t, plain);
    // What rolls along the floor in front of the feet.
    const low = 0.92 * (1 - smoothstep(0.55, 1.0, t));
    if (low > 0)
      smoke(
        front,
        s,
        FRONT.map((p) => ({
          x: mix(AT.x, p.x, out) + 14 * wind,
          y: p.y,
          r: p.r * out * (1 - 0.35 * wind),
        })),
        undefined,
        low,
        plain,
      );
  },
};
