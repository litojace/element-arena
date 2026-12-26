import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, leave, life, mix, pop, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { faded } from "../signature/pens";
import {
  arc,
  contactShadow,
  curveAt,
  cutStar,
  disc,
  sized,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";

/**
 * Stars & Stripes' entrance: the red carpet. It comes rolling down the floor
 * in one long bend and runs out under the fighter's feet; velvet ropes
 * spring up along it, the star of the Walk of Fame lights under the feet, and
 * two lamps swing their soft light in as little gold stars pop. Then it rolls
 * itself up again.
 *
 * Seconds: down by 0.62, the ropes up 0.4 to 0.86, the star lit by 0.95, the
 * lamps on 0.8 to 1.7; it rolls up from 1.7 and is gone by 2.3.
 */
const LENGTH = 2.4;
const DOWN = 0.62;
const UP = [1.7, 2.18] as const;
const RED = { ink: 0x4a0b16, base: 0xd9283a, lit: 0xf8606a, shade: 0x9c1629 };
const GOLD = { ink: 0x6a3606, base: 0xffc23a, lit: 0xfff0a8, shade: 0xd98a1c };
const VELVET = { ink: 0x33101c, base: 0x2f55c8, lit: 0x86a6ff };
const PINK = { base: 0xf08a9c, lit: 0xffc2cc };
const SPARK = { ink: 0x8a4a08, lit: 0xffffff, shade: 0xffd25a };

/** The middle of the carpet, from far off to the near end, and its width. */
const RUN: Pt[] = [
  { x: 122, y: -62 },
  { x: 74, y: -44 },
  { x: 24, y: -21 },
  { x: -30, y: -6 },
  { x: -96, y: 1 },
];
const wide = (k: number) => mix(14, 31, k ** 0.8);
/** Which side of it is the far one. */
const FAR = 1;
/** A point `k` along the carpet, `v` across it (-1 to 1). */
function onCarpet(k: number, v: number): Pt {
  const a = curveAt(RUN, Math.max(0, k - 0.02)),
    b = curveAt(RUN, Math.min(1, k + 0.02)),
    c = curveAt(RUN, k),
    l = Math.hypot(b.x - a.x, (b.y - a.y) * 2.2) || 1,
    // Square to the way it runs on the floor, which we see from above aslant.
    nx = (-(b.y - a.y) * 2.2) / l,
    ny = (b.x - a.x) / l / 2.2,
    w = wide(k);
  return { x: c.x + nx * w * v, y: c.y + ny * w * v };
}
const strip = (from: number, to: number, a: number, b: number, n: number) => [
  ...Array.from({ length: n + 1 }, (_, i) => onCarpet(mix(from, to, i / n), a)),
  ...Array.from({ length: n + 1 }, (_, i) => onCarpet(mix(to, from, i / n), b)),
];

/** The cloth lying from its far end to `to`, and the roll still to go. */
function cloth(g: G, s: Stage, to: number, turn: number, plain: boolean) {
  if (to <= 0.01) return;
  const n = plain ? 10 : 20,
    at = (pts: Pt[]) => pts.map(s.at);
  solidShape(g, at(strip(0, to, -1, 1, n)), RED.base, RED.ink, 1.7 * s.u);
  for (const v of [-1, 1])
    g.fillStyle(GOLD.base).fillPoints(
      at(strip(0, to, v * 0.93, v * 0.8, n)),
      true,
    );
  if (!plain) {
    g.fillStyle(RED.lit, 0.55).fillPoints(
      at(strip(0, to, -0.7, -0.34, n)),
      true,
    );
    g.fillStyle(RED.shade, 0.6).fillPoints(
      at(strip(0, to, 0.4, 0.74, n)),
      true,
    );
  }
  // The roll: thick at first, thin at the end, its spiral on its near side.
  const r = mix(13, 0, Math.min(1, to) ** 1.6),
    a = onCarpet(to, -1),
    b = onCarpet(to, 1);
  if (r < 1) {
    if (plain) return;
    // Fringe at the end that has run out.
    g.lineStyle(1.5 * s.u, GOLD.base);
    for (let i = 0; i <= 12; i++) {
      const p = onCarpet(to, mix(-0.95, 0.95, i / 12)),
        q = onCarpet(Math.max(0, to - 0.03), mix(-0.95, 0.95, i / 12)),
        l = Math.hypot(p.x - q.x, p.y - q.y) || 1;
      g.strokePoints(
        at([
          p,
          { x: p.x + ((p.x - q.x) / l) * 5, y: p.y + ((p.y - q.y) / l) * 5 },
        ]),
      );
    }
    return;
  }
  const [far, near] = a.y < b.y ? [a, b] : [b, a],
    body = [
      { x: far.x, y: far.y + 1 },
      { x: far.x, y: far.y - 2 * r },
      { x: near.x, y: near.y - 2 * r },
      { x: near.x, y: near.y + 1 },
    ];
  solidShape(g, at(body), RED.shade, RED.ink, 1.7 * s.u);
  g.fillStyle(RED.lit).fillPoints(
    at([
      { x: far.x, y: far.y - 1.7 * r },
      { x: near.x, y: near.y - 1.7 * r },
      { x: near.x, y: near.y - 1.2 * r },
      { x: far.x, y: far.y - 1.2 * r },
    ]),
    true,
  );
  const c = s.at({ x: near.x, y: near.y - r }),
    end = arc(c, r * 0.72 * s.u, r * 1.06 * s.u, 0, TAU, 18);
  solidShape(g, end, RED.base, RED.ink, 1.7 * s.u);
  g.lineStyle(1.5 * s.u, GOLD.base).strokePoints(
    Array.from({ length: 20 }, (_, i) => {
      const k = i / 19,
        q = turn + k * TAU * 1.8;
      return {
        x: c.x + Math.cos(q) * r * 0.6 * k * s.u,
        y: c.y + Math.sin(q) * r * 0.88 * k * s.u,
      };
    }),
  );
}

/** Where the posts stand along the far side of the carpet, and in pairs along
 *  the near one: never where a rope would hang before the fighter. */
const FAR_SIDE = [[0.1, 0.33, 0.62, 0.9]],
  NEAR_SIDE = [
    [0.05, 0.24],
    [0.84, 0.99],
  ];
const post = (k: number, v: number): Pt => onCarpet(k, v * (1 + 9 / wide(k)));
const tall = (k: number) => mix(21, 36, k);

/** A run of posts with velvet hung from one to the next. They spring up as
 *  the carpet has passed them. */
function ropes(
  g: G,
  s: Stage,
  posts: number[],
  v: number,
  t: number,
  plain: boolean,
) {
  const up = posts.map((k) => {
    const from = 0.3 + 0.36 * k,
      gone = span(t, 1.62 + 0.2 * (1 - k), 1.82 + 0.2 * (1 - k));
    return pop(span(t, from, from + 0.24)) * (1 - gone * gone);
  });
  for (let i = 0; i < posts.length; i++) {
    const k = posts[i]!,
      p = post(k, v),
      size = mix(0.6, 1.02, k),
      h = tall(k) * up[i]!;
    // The rope from the post before, once both are standing.
    const both = i ? Math.min(up[i]!, up[i - 1]!) : 0;
    if (both > 0.3) {
      const o = post(posts[i - 1]!, v),
        a = { x: o.x, y: o.y - tall(posts[i - 1]!) * up[i - 1]! + 3 * size },
        b = { x: p.x, y: p.y - h + 4 * size },
        sag = 13 * size,
        line = Array.from({ length: 11 }, (_, j) => {
          const q = j / 10;
          return s.at({
            x: mix(a.x, b.x, q),
            y: mix(a.y, b.y, q) + sag * 4 * q * (1 - q),
          });
        });
      g.lineStyle(7 * size * s.u, VELVET.ink).strokePoints(line);
      g.lineStyle(4.4 * size * s.u, VELVET.base).strokePoints(line);
      if (!plain)
        g.lineStyle(1.4 * size * s.u, VELVET.lit).strokePoints(
          line.map((q) => ({ x: q.x, y: q.y - 1 * size * s.u })),
        );
    }
    if (h < 1) continue;
    contactShadow(g, s, { x: p.x, y: p.y, w: 14 * size }, 0.7 * up[i]!);
    const foot = s.at(p);
    solidShape(
      g,
      arc(foot, 8 * size * s.u, 3.2 * size * s.u, 0, TAU, 14),
      GOLD.shade,
      GOLD.ink,
      1.3 * s.u,
    );
    const w = 2.1 * size;
    solidShape(
      g,
      [
        s.at({ x: p.x - w, y: p.y }),
        s.at({ x: p.x - w, y: p.y - h }),
        s.at({ x: p.x + w, y: p.y - h }),
        s.at({ x: p.x + w, y: p.y }),
      ],
      GOLD.base,
      GOLD.ink,
      1.3 * s.u,
    );
    const top = s.at({ x: p.x, y: p.y - h - 2.5 * size });
    disc(g.fillStyle(GOLD.ink), top.x, top.y, 5.6 * size * s.u);
    disc(g.fillStyle(GOLD.base), top.x, top.y, 4.2 * size * s.u);
    disc(
      g.fillStyle(GOLD.lit),
      top.x - 1.3 * size * s.u,
      top.y - 1.4 * size * s.u,
      1.6 * size * s.u,
    );
  }
}

/** A five-pointed star lying on the floor, `k` of `r` big. */
const flatStar = (s: Stage, r: number, flat: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * TAU - Math.PI / 2,
      d = i % 2 ? r * 0.46 : r;
    return s.at({ x: Math.cos(a) * d, y: 2 + Math.sin(a) * d * flat });
  });

/** The star of the Walk of Fame, let into the floor under the feet. */
function fameStar(g: G, s: Stage, t: number, flat: number) {
  const k = pop(span(t, 0.62, 0.95)),
    a = life(t, 0.62, 0.72, 1.72, 2);
  if (a <= 0) return;
  const pen = faded(g, a),
    r = 47 * k;
  pen.fillStyle(GOLD.ink).fillPoints(flatStar(s, r + 5, flat), true);
  pen.fillStyle(GOLD.base).fillPoints(flatStar(s, r + 2, flat), true);
  pen.fillStyle(PINK.base).fillPoints(flatStar(s, r * 0.82, flat), true);
  pen
    .fillStyle(PINK.lit, life(t, 0.9, 1.1, 1.5, 1.75))
    .fillPoints(flatStar(s, r * 0.6, flat), true);
}

const SLICES = 6;
/** The two lamps' light: soft, wide, each swinging in from its own side. */
function lamps(g: G, s: Stage, t: number, plain: boolean) {
  const a = life(t, 0.72, 1.05, 1.5, 1.85);
  if (a <= 0) return;
  const layers = plain ? 2 : 4;
  for (const way of [-1, 1]) {
    const swing =
        mix(0.5, -0.1, easeOut(span(t, 0.72, 1.25))) + 0.05 * Math.sin(t * 4),
      from = { x: way * 126, y: way < 0 ? -34 : -14 },
      aim = { x: way * mix(40, 96, swing), y: -101 };
    // Brightest at the glass, gone before it ends: slices of it, each weaker.
    for (let j = 0; j < SLICES; j++) {
      const at = (q: number) => ({
          x: mix(from.x, aim.x, q),
          y: mix(from.y, aim.y, q),
          half: mix(3, 25, q),
        }),
        p = at(j / SLICES),
        q = at((j + 1) / SLICES);
      for (let i = 0; i < layers; i++) {
        const k = 1 - i / layers;
        g.fillStyle(
          way < 0 ? 0xffe9b0 : 0xd8e6ff,
          (0.62 / layers) * a * (1 - (j + 0.5) / SLICES),
        ).fillPoints(
          [
            { x: p.x - p.half * k, y: p.y },
            { x: q.x - q.half * k, y: q.y },
            { x: q.x + q.half * k, y: q.y },
            { x: p.x + p.half * k, y: p.y },
          ].map(s.at),
          true,
        );
      }
    }
    // The lamp itself, on its little stand.
    const c = s.at(from),
      up = pop(span(t, 0.6, 0.82)) * (1 - span(t, 1.82, 2));
    if (up <= 0) continue;
    const u = s.u * up;
    contactShadow(g, s, { x: from.x, y: from.y + 16, w: 22 }, 0.7 * up);
    g.lineStyle(4.6 * u, GOLD.ink).strokePoints([
      c,
      { x: c.x, y: c.y + 16 * u },
    ]);
    g.lineStyle(2 * u, GOLD.base).strokePoints([
      c,
      { x: c.x, y: c.y + 16 * u },
    ]);
    const lean = Math.atan2(aim.y - from.y, aim.x - from.x),
      p = (x: number, y: number) => ({
        x: c.x + (Math.cos(lean) * x - Math.sin(lean) * y) * u,
        y: c.y + (Math.sin(lean) * x + Math.cos(lean) * y) * u,
      });
    solidShape(
      g,
      [p(-8, -5), p(8, -8.5), p(8, 8.5), p(-8, 5)],
      0x3b4470,
      0x14182e,
      1.4 * u,
    );
    solidShape(
      g,
      [p(7, -9), p(11, -9), p(11, 9), p(7, 9)],
      mixLamp(a),
      0x14182e,
      1.2 * u,
    );
  }
}
/** The lamp's glass, dull until it is on. */
const mixLamp = (a: number) => (a > 0.5 ? 0xfff6d2 : 0xc9b98a);

/** Little gold stars that pop up along the ropes and shrink away. */
function sparks(g: G, s: Stage, t: number, plain: boolean) {
  const n = plain ? 7 : 18;
  for (let i = 0; i < n; i++) {
    const from = 0.86 + 0.62 * hash(i),
      k = span(t, from, from + 0.5);
    if (k <= 0 || k >= 1) continue;
    const way = i % 2 ? 1 : -1,
      p = s.at({
        x: way * mix(52, 128, hash(i + 4)) + way * 6 * k,
        y: mix(-30, -86, hash(i + 9)) - 13 * easeOut(k) + 12 * k * k,
      });
    cutStar(
      g,
      p.x,
      p.y,
      mix(4.5, 8, hash(i + 2)) * Math.sin(Math.PI * k ** 0.7) * s.u,
      SPARK,
      1,
      0.5 * Math.sin(k * 5 + i),
    );
  }
}

export const RED_CARPET: DrawnEntrance = {
  length: LENGTH,
  still: 1.28,
  reach: { w: 292, h: 142, feet: 0.68 },
  draw(under, x, y, sc, t, _front, flat = 0.42, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      down = easeOut(span(t, 0, DOWN)) ** 1.1,
      back = smoothstep(...UP, t),
      to = Math.min(1, down) * (1 - back),
      left = leave(t, 1.98, UP[1]);
    softPool(
      under,
      s,
      { x: 0, y: 1, w: 226, flat },
      0xffd98a,
      0.5 * life(t, 0.7, 1.05, 1.6, 2.1),
      plain ? 5 : 11,
    );
    lamps(under, s, t, plain);
    for (const run of FAR_SIDE) ropes(under, s, run, FAR, t, plain);
    // The roll goes off into the distance.
    if (left > 0)
      cloth(under, sized(s, onCarpet(0, 0), left), to, -to * 16, plain);
    fameStar(under, s, t, flat);
    for (const run of NEAR_SIDE) ropes(under, s, run, -FAR, t, plain);
    sparks(under, s, t, plain);
  },
};
