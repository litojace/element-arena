import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, leave, mix, pop, span } from "../fx-timing";
import { faded } from "../signature/pens";
import {
  curveAt,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import type { DrawnVictory } from "../signature/victory";

/**
 * Nova Vanguard's victory: armour plates of light fly in and lock together
 * behind the hero into a winged crest. Its star core comes on, and a second
 * wing of hard light fans out between the plates and far past them.
 *
 * Seconds: the plates lock from the middle out by 0.7, the core lights at
 * 0.75, its light runs out along the plates to 1.15 and the fan opens with
 * it from 0.82 to 1.24. From 1.76 the light draws back in and the plates fold
 * up into the core from the lowest; it flares once at 2.08 and is gone.
 */
const LENGTH = 2.2;
const STEEL = { ink: 0x14203c, lit: 0xf4f9ff, base: 0xb9c9e4, shade: 0x6f86b4 };
const LIGHT = { base: 0x35c8ff, lit: 0xd6f6ff };
const GOLD = { ink: 0x6a3606, base: 0xffc23a, lit: 0xfff0a4, shade: 0xd98a1c };

/** The right wing's plates from the top down, swept up into a V: where each
 *  meets the body, and its tip. */
const BLADES: { root: [Pt, Pt]; tip: [Pt, Pt] }[] = [
  {
    root: [
      { x: 12, y: -70 },
      { x: 16, y: -57 },
    ],
    tip: [
      { x: 45, y: -107 },
      { x: 54, y: -97 },
    ],
  },
  {
    root: [
      { x: 17, y: -53 },
      { x: 20, y: -40 },
    ],
    tip: [
      { x: 71, y: -101 },
      { x: 75, y: -84 },
    ],
  },
  {
    root: [
      { x: 19, y: -36 },
      { x: 19, y: -25 },
    ],
    tip: [
      { x: 84, y: -73 },
      { x: 82, y: -59 },
    ],
  },
  {
    root: [
      { x: 17, y: -21 },
      { x: 13, y: -13 },
    ],
    tip: [
      { x: 68, y: -43 },
      { x: 64, y: -32 },
    ],
  },
];
/** Where the core is. */
const CORE: Pt = { x: 0, y: -89 };
/** When the light starts to draw in; the plates follow. */
const CLOSES = 1.76;
/** The core's last flare: it starts, hides the core, and is gone. */
const FLARE = [1.98, 2.08, LENGTH] as const;
/** How far out each plate starts. */
const FROM = 22;

function blade(
  g: G,
  s: Stage,
  way: number,
  i: number,
  t: number,
  plain: boolean,
) {
  const start = 0.1 + (BLADES.length - 1 - i) * 0.09,
    k = pop(span(t, start, start + 0.26));
  if (k <= 0) return;
  const { root, tip } = BLADES[i],
    shuts = CLOSES + 0.04 + 0.02 * (BLADES.length - 1 - i),
    out = leave(t, shuts, shuts + 0.2);
  if (out <= 0.06) return;
  const // It slides in from outside and locks with a pop.
    off = FROM * (1 - k),
    // On the way out it shortens to its root and the root runs to the core.
    at = (p: Pt) =>
      s.at({
        x: way * mix(CORE.x, p.x + off, out),
        y: mix(CORE.y, p.y, out),
      }),
    on = (along: number, v: number): Pt => {
      const u = along * out,
        a = {
          x: mix(root[0].x, tip[0].x, u),
          y: mix(root[0].y, tip[0].y, u),
        },
        b = { x: mix(root[1].x, tip[1].x, u), y: mix(root[1].y, tip[1].y, u) };
      return at({ x: mix(a.x, b.x, v), y: mix(a.y, b.y, v) });
    },
    pen = faded(g, Math.min(1, k * 1.6));
  // Hard light round the plate, then the plate: three facets of steel.
  pen
    .lineStyle(6 * s.u, LIGHT.base, 0.22)
    .strokePoints([on(0, 0), on(1, 0), on(1, 1), on(0, 1)], true, true);
  solidShape(
    pen,
    [on(0, 0), on(1, 0), on(0.93, 0.55), on(1, 1), on(0, 1)],
    STEEL.base,
    STEEL.ink,
    1.6 * s.u,
  );
  pen
    .fillStyle(STEEL.lit)
    .fillPoints([on(0, 0), on(1, 0), on(0.95, 0.34), on(0, 0.4)], true);
  pen
    .fillStyle(STEEL.shade)
    .fillPoints([on(0, 0.72), on(0.94, 0.68), on(1, 1), on(0, 1)], true);
  // A seam of energy down its length, filling from the core.
  const run = span(t, 0.75 + i * 0.03, 1.1 + i * 0.03),
    seam = (to: number) => [on(0.06, 0.55), on(mix(0.06, 0.86, to), 0.5)];
  pen.lineStyle(3 * s.u, STEEL.ink).strokePoints(seam(1));
  if (run > 0) pen.lineStyle(2 * s.u, LIGHT.lit).strokePoints(seam(run));
  if (plain) return;
  // Rivets at the root, a cut across near the tip.
  pen
    .lineStyle(1 * s.u, STEEL.ink, 0.7)
    .strokePoints([on(0.72, 0), on(0.66, 1)]);
  for (const v of [0.2, 0.85]) {
    const p = on(0.12, v);
    pen.fillStyle(STEEL.ink).fillEllipse(p.x, p.y, 2.4 * s.u, 2.4 * s.u, 8);
  }
  const gleam = span(t, 1 + i * 0.04, 1.3 + i * 0.04);
  if (gleam > 0 && gleam < 1)
    pen
      .fillStyle(0xffffff, 0.8 * Math.sin(Math.PI * gleam))
      .fillPoints(
        [
          on(gleam, 0),
          on(Math.min(1, gleam + 0.1), 0),
          on(Math.min(1, gleam + 0.04), 0.7),
          on(Math.max(0, gleam - 0.06), 0.7),
        ],
        true,
      );
}
/** The core: a gold star on a six-sided shield. */
function core(g: G, s: Stage, t: number) {
  const k = pop(span(t, 0, 0.28));
  // Whole until the flare hides it (flare below).
  if (k <= 0.02 || t >= FLARE[1]) return;
  const c = CORE,
    ring = (r: number, n: number, turn = 0, dent = 1): Pt[] =>
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * TAU - Math.PI / 2 + turn,
          d = r * k * (i % 2 ? dent : 1);
        return s.at({ x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d });
      }),
    on = smoothstep(0.68, 0.8, t) * Math.min(1, k),
    o = s.at(c);
  g.fillStyle(LIGHT.base, 0.2 * on);
  for (const r of [34, 28])
    g.fillEllipse(o.x, o.y, r * 2 * s.u, Math.min(23, r) * 2 * s.u, 28);
  solidShape(g, ring(21, 6), STEEL.base, STEEL.ink, 1.8 * s.u);
  g.fillStyle(STEEL.ink).fillPoints(ring(16.5, 6), true);
  g.fillStyle(LIGHT.base, 0.25 + 0.6 * on).fillPoints(ring(15, 6), true);
  const star = ring(14, 10, 0, 0.45);
  solidShape(g, star, GOLD.base, GOLD.ink, 1.3 * s.u);
  star.forEach((p, i) => {
    const q = star[(i + 1) % 10];
    g.fillStyle(i % 2 ? GOLD.lit : GOLD.shade).fillTriangle(
      o.x,
      o.y,
      p.x,
      p.y,
      q.x,
      q.y,
    );
  });
}
/** The flare it goes in: a ball of light as wide as the core, drawn out to
 *  either side as it dies down to a streak. */
function flare(g: G, s: Stage, t: number) {
  if (t <= FLARE[0]) return;
  const up = easeOut(span(t, FLARE[0], FLARE[1])),
    dies = span(t, FLARE[1], FLARE[2]),
    o = s.at(CORE),
    /** A ball with a point to either side, and shorter ones up and down. */
    lens = (ball: number, long: number, high: number) =>
      Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * TAU,
          r = i % 12 === 0 ? long : i % 12 === 6 ? high : ball;
        return {
          x: o.x + Math.cos(a) * r * s.u,
          y: o.y + Math.sin(a) * r * s.u,
        };
      }),
    ball = 23.5 * up * (1 - dies) ** 1.3;
  g.fillStyle(LIGHT.base, 0.5 * up * (1 - dies)).fillPoints(
    lens(ball * 1.1, mix(40, 62, dies) * up, 26 * up * (1 - dies)),
    true,
  );
  g.fillStyle(0xffffff, up * (1 - dies ** 3)).fillPoints(
    lens(ball, mix(30, 54, dies) * up, 25 * up * (1 - dies)),
    true,
  );
}
/** The fan of hard light on the right, from the top down: each blade's tip,
 *  its root on the way to the core. */
const RAYS: { root: Pt; tip: Pt }[] = [
  { root: { x: 14, y: -62 }, tip: { x: 90, y: -104 } },
  { root: { x: 17, y: -50 }, tip: { x: 121, y: -89 } },
  { root: { x: 19, y: -38 }, tip: { x: 137, y: -62 } },
  { root: { x: 18, y: -28 }, tip: { x: 128, y: -34 } },
  { root: { x: 15, y: -20 }, tip: { x: 96, y: -13 } },
];
/** One blade of the fan, out of the core's light: it shoots to its tip. */
function ray(
  g: G,
  s: Stage,
  way: number,
  i: number,
  t: number,
  plain: boolean,
) {
  const start = 0.82 + i * 0.045,
    shuts = CLOSES + 0.02 * i,
    out = easeOut(span(t, start, start + 0.22)) * leave(t, shuts, shuts + 0.2);
  if (out <= 0.02) return;
  const { root, tip } = RAYS[i],
    dx = tip.x - root.x,
    dy = tip.y - root.y,
    l = Math.hypot(dx, dy),
    // `u` along the blade, `v` to its side.
    on = (u: number, v: number) =>
      s.at({
        x: way * (root.x + dx * u * out - (dy / l) * v),
        y: root.y + dy * u * out + (dx / l) * v,
      }),
    shape = (w: number) => [
      // Cut like the plates: straight sides, a slanted end.
      on(0, -w * 0.5),
      on(0.88, -w),
      on(1, w * 0.1),
      on(0.8, w),
      on(0, w * 0.5),
    ],
    hum = 0.85 + 0.15 * Math.sin(t * 7 + i);
  if (!plain)
    g.lineStyle(7 * s.u, LIGHT.base, 0.16 * hum).strokePoints(
      shape(5.6),
      true,
      true,
    );
  solidShape(g, shape(5.6), 0x4fcdfb, 0x0f5d94, 1.5 * s.u);
  g.fillStyle(LIGHT.lit).fillPoints(
    [on(0.1, -1.4), on(0.87, -2.6), on(0.94, 0), on(0.84, 1.6), on(0.1, 0.6)],
    true,
  );
}
/** Small six-sided plates spin in from round about before they lock. */
function chips(g: G, s: Stage, t: number) {
  for (let i = 0; i < 12; i++) {
    const k = span(t, 0.02 + 0.3 * hash(i), 0.34 + 0.4 * hash(i));
    if (k <= 0 || k >= 1) continue;
    const way = i % 2 ? 1 : -1,
      p = curveAt(
        [
          { x: way * 88, y: -10 - 60 * hash(i + 3) },
          { x: way * 66, y: -84 },
          { x: way * 24, y: -76 },
        ],
        easeOut(k),
      ),
      o = s.at(p),
      r = (3.4 + 2 * hash(i + 5)) * s.u;
    g.fillStyle(LIGHT.lit, Math.sin(Math.PI * k)).fillPoints(
      Array.from({ length: 6 }, (_, j) => ({
        x: o.x + Math.cos((j / 6) * TAU + k * 4) * r,
        y: o.y + Math.sin((j / 6) * TAU + k * 4) * r * 0.8,
      })),
      true,
    );
  }
}
export const HERO_CREST: DrawnVictory = {
  length: LENGTH,
  still: 1.45,
  reach: { w: 292, h: 142, feet: 0.68 },
  draw(under, x, y, sc, t, flat = WORLD_ART.groundY, plain = false) {
    const s = stageAt(x, y, sc),
      g = under;
    softPool(
      g,
      s,
      { x: 0, y: 0, w: 74, flat },
      LIGHT.base,
      0.4 * smoothstep(0.65, 0.95, t) * (1 - smoothstep(1.8, 2.15, t)),
      plain ? 4 : 8,
    );
    if (!plain) chips(g, s, t);
    // The fan opens behind the steel.
    for (let i = 0; i < RAYS.length; i++)
      for (const way of [-1, 1]) ray(g, s, way, i, t, plain);
    for (let i = BLADES.length - 1; i >= 0; i--)
      for (const way of [-1, 1]) blade(g, s, way, i, t, plain);
    core(g, s, t);
    flare(g, s, t);
  },
};
