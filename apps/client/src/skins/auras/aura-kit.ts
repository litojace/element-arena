import type Phaser from "phaser";
import { auraTurn } from "../aura-turn";
import { lerpColor, mix } from "../fx-timing";

/**
 * Tools the Shop's auras are drawn with (docs/shop-auras.md). Tools only: no
 * aura is one of these on its own.
 *
 * Aura units: the fighter's shadow is 48 to each side, the ring that marks
 * its team lies at about 73, and the fighter is about 150 tall.
 *
 * What a match pays for is the floor painted (twice where two shapes lie on
 * each other), the triangles and how long their edges are, and shapes that
 * aren't convex, which are cut up anew every frame. So colors lie side by
 * side in bands (`strip`), not as whole shapes stacked up, and what is hidden
 * isn't drawn.
 */
export type G = Phaser.GameObjects.Graphics;
export type Pt = { x: number; y: number };
export const TAU = Math.PI * 2;

/** What an aura may take up, so faces, names, health bars and the team's ring
 *  stay clear (shop-auras.test.ts). */
export const AURA_ROOM = {
  /** To each side: inside the ring that marks the team. */
  side: 71,
  /** Over the floor: under the name and the health bar. */
  up: 140,
  /** What passes in front of the fighter stays under `up` of it within `side`
   *  of its middle: that is where its face begins, seen from the side too. */
  face: { side: 52, up: 52 },
} as const;

/** Where, when and how richly an aura is drawn this frame. */
export interface AuraStage {
  /** Under the fighter, and over it. One layer for both where there is one. */
  back: G;
  front: G;
  x: number;
  y: number;
  /** ms; held at 0 under Reduce motion. */
  t: number;
  reduced: boolean;
  /** Height over width of the floor: 0.2 on the menus, more seen from above. */
  flat: number;
  /** Draw the extras (High and Medium). Low keeps the object itself. */
  lavish: boolean;
}
export type DrawAura = (s: AuraStage) => void;

/** Round the fighter at angle `a` (0 right, a quarter turn nearest the
 *  camera), `r` out and `h` over the floor. */
export const spot = (s: AuraStage, a: number, r: number, h = 0): Pt => ({
  x: s.x + Math.cos(a) * r,
  y: s.y + Math.sin(a) * r * s.flat - h,
});
/** Where something in the air is at angle `a`, `r` out and `h` over the floor:
 *  as `spot`, but drawn in behind the fighter, where the floor of a match
 *  would else carry it up beside a snout. */
export const aloft = (s: AuraStage, a: number, r: number, h: number): Pt => {
  const near = nearness(a);
  return {
    x: s.x + Math.cos(a) * r,
    y: s.y + (0.65 * near + 0.35 * near * near) * r * s.flat - h,
  };
};
/** The layer for something at angle `a`: over the fighter when nearer. */
export const layerAt = (s: AuraStage, a: number) =>
  Math.sin(a) > 0 ? s.front : s.back;
/** 1 nearest the camera, -1 farthest. */
export const nearness = (a: number) => Math.sin(a);
/** The turn everything that goes round shares (aura-turn.ts). */
export const turnAt = (s: AuraStage) => auraTurn(s.t);
/** A slow swing from -1 to 1 every `ms`, `phase` turns ahead. */
export const swing = (s: AuraStage, ms: number, phase = 0) =>
  Math.sin((s.t / ms + phase) * TAU);

/** The menus look along the floor, where a picture lying flat would be a line
 *  and what passes in front would hide the feet: every aura leans toward them
 *  this much. */
export const LEAST_FLAT = 0.32;
/** How big what goes round the fighter is drawn: small, as the menus need it to
 *  keep the feet in sight, and the same everywhere. The floor (`flat`) says
 *  only where such a thing is, never how large it is or what shape it has: how
 *  deep it looks comes from `LEAST_FLAT`. */
export const PASSER = 0.68;

/** Phaser.WEBGL: how a match draws. */
const WEBGL = 2;
/** What a Graphics that wants triangles shows `drawsTriangles`. */
export const TRIANGLES = { scene: { sys: { renderer: { type: WEBGL } } } };
/** Whether `g` is drawn by the GPU, a match's, which takes triangles only. A
 *  2D canvas (the menus' stages, a card, the Plaza) takes whole shapes: cut up,
 *  they would show their joints. It has no blend between corners either. */
export const drawsTriangles = (g: G) =>
  // A stand-in has no scene, or answers any name with a function that draws
  // nothing (cosmetic-fx-preview.ts, noGraphics).
  (g as Partial<G>).scene?.sys?.renderer?.type === WEBGL;

/** How far into its jump something is that hops once every `every` ms, in the
 *  air for `air` of it: 0 on the floor, 1 at the top. */
export function hop(s: AuraStage, every: number, phase: number, air = 0.4) {
  const k = (((s.t / every + phase) % 1) + 1) % 1;
  return k < air ? 4 * (k / air) * (1 - k / air) : 0;
}
/** Where `n` things spread evenly round the fighter are now, the farthest
 *  first, as they must be drawn. */
export const spread = (n: number, turn: number) =>
  Array.from({ length: n }, (_, i) => ({ i, a: turn + (i / n) * TAU })).sort(
    (p, q) => nearness(p.a) - nearness(q.a),
  );
/** A corner of a little drawing, from its own middle. */
export type Corner = readonly [x: number, y: number];
/** A little drawing's corners, put down at `p`: `k` times as large, `kx`
 *  times as wide, swung `lean` to the left for every unit down. */
export const put = (
  p: Pt,
  corners: readonly Corner[],
  k = 1,
  kx = k,
  lean = 0,
): Pt[] =>
  corners.map(([x, y]) => ({
    x: p.x + x * kx - y * k * lean,
    y: p.y + y * k,
  }));
/** `r` out at angle `a` on a thing cut flat, before the floor flattens it. */
export const cutAt = (a: number, r: number): Pt => ({
  x: Math.cos(a) * r,
  y: Math.sin(a) * r,
});
/** Lays a flat thing's corners on the floor, `turn` round and `h` over it. */
export function laid(s: AuraStage, turn: number, h: number) {
  const [c, n] = [Math.cos(turn), Math.sin(turn)];
  return (p: Pt): Pt => ({
    x: s.x + p.x * c - p.y * n,
    y: s.y + (p.x * n + p.y * c) * s.flat - h,
  });
}

/** A convex shape as triangles: every other corner cut off, again and again.
 *  Fat triangles draw faster than a fan's long splinters. */
export function cutUp(g: G, pts: Pt[]) {
  const cut = (p: Pt, q: Pt, r: Pt) =>
    g.fillTriangle(p.x, p.y, q.x, q.y, r.x, r.y);
  let n = pts.length;
  // Most have three or four corners: nothing to thin out.
  if (n > 4) pts = pts.slice();
  for (; n > 4; n = Math.ceil(n / 2))
    for (let i = 0; i < n; i += 2) {
      if (i + 1 < n) cut(pts[i], pts[i + 1], pts[(i + 2) % n]);
      pts[i / 2] = pts[i];
    }
  if (n === 4) cut(pts[2], pts[3], pts[0]);
  if (n > 2) cut(pts[0], pts[1], pts[2]);
}
/** A filled shape. It must be convex: a match never asks. */
export function shape(g: G, pts: Pt[], color: number, alpha = 1) {
  if (pts.length < 3 || alpha <= 0) return;
  g.fillStyle(color, alpha);
  if (drawsTriangles(g)) cutUp(g, pts);
  else g.fillPoints(pts, true);
}
/** A closed loop on the floor (or `h` over it), `r` out at each angle. */
export const loop = (
  s: AuraStage,
  r: (a: number) => number,
  n: number,
  h = 0,
): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU;
    return spot(s, a, r(a), h);
  });

/** How far a far half reaches under the near one, so no seam shows. */
const OVERLAP = 0.06;
/** The two halves of the way round. An outline (`ink`) stops short of the
 *  color over it, or its cut end would show as a line across the seam. */
export const HALVES = [
  {
    near: false,
    from: Math.PI - OVERLAP,
    to: TAU + OVERLAP,
    ink: [Math.PI - OVERLAP, TAU + OVERLAP],
  },
  { near: true, from: 0, to: Math.PI, ink: [0.03, Math.PI - 0.03] },
] as const;
/** An edge, sampled from angle `from` to `to` in `n` steps. */
export const line = (
  at: (a: number) => Pt,
  from: number,
  to: number,
  n: number,
): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => at(from + ((to - from) * i) / n));
/** The band between two edges of as many points each. */
export function strip(g: G, one: Pt[], other: Pt[], color: number, alpha = 1) {
  if (one.length < 2 || alpha <= 0) return;
  g.fillStyle(color, alpha);
  if (!drawsTriangles(g)) {
    g.fillPoints([...one, ...[...other].reverse()], true);
    return;
  }
  for (let i = 1; i < one.length; i++) {
    const [p, q, r, t] = [one[i - 1], one[i], other[i - 1], other[i]];
    g.fillTriangle(p.x, p.y, q.x, q.y, r.x, r.y);
    g.fillTriangle(q.x, q.y, t.x, t.y, r.x, r.y);
  }
}
/** A color and how strong it is. */
export type Tone = readonly [color: number, alpha: number];
const mixTone = ([c0, a0]: Tone, [c1, a1]: Tone, k: number): Tone => [
  lerpColor(c0, c1, k),
  mix(a0, a1, k),
];
/** The tone to lay over `under` to get `wanted`, which is as strong or
 *  stronger. */
function toneOver([c1, a1]: Tone, [c0, a0]: Tone): Tone {
  const a = 1 - (1 - a1) / (1 - a0),
    part = (shift: number) => {
      const [wanted, under] = [(c1 >> shift) & 255, (c0 >> shift) & 255],
        v = (a1 * wanted - (1 - a) * a0 * under) / a;
      return Math.min(255, Math.max(0, Math.round(v))) << shift;
    };
  return a <= 0 ? [c1, 0] : [part(16) | part(8) | part(0), a];
}
/** A line of a blend, and its tone there. */
export type Stop = readonly [edge: Pt[], tone: Tone];
/** How many steps stand in for a blend between two lines on a 2D canvas. */
const STEPS = 4;
/** Bands that blend from each line's tone to the next's. The first is the
 *  strongest and none is stronger than the one before. */
export function blend(g: G, stops: readonly Stop[], count = STEPS) {
  if (stops[0][0].length < 2) return;
  const pairs = stops.slice(1).map((to, i) => [stops[i], to] as const);
  if (drawsTriangles(g)) {
    for (const [from, to] of pairs) blendBand(g, from, to);
    return;
  }
  // The faintest first, over everything; each next one over the last but a
  // step shorter. Side by side, they would show a joint at every step.
  const steps = pairs.flatMap(([[one, from], [other, to]]) =>
    Array.from({ length: count }, (_, i) => ({
      edge: one.map((p, n) => ({
        x: p.x + ((other[n].x - p.x) * (i + 1)) / count,
        y: p.y + ((other[n].y - p.y) * (i + 1)) / count,
      })),
      tone: mixTone(from, to, (i + 0.5) / count),
    })),
  );
  let under: Tone = [0, 0];
  for (const { edge, tone } of steps.reverse()) {
    strip(g, stops[0][0], edge, ...toneOver(tone, under));
    under = tone;
  }
}
/** A triangle's three corners take the style's first three tones. */
function blendBand(g: G, [one, from]: Stop, [other, to]: Stop) {
  const half = (a: Tone, b: Tone, near: Pt[], far: Pt[], step: 0 | 1) => {
    g.fillGradientStyle(a[0], a[0], b[0], b[0], a[1], a[1], b[1], b[1]);
    for (let i = 1; i < near.length; i++) {
      const [p, q, r] = [near[i - 1], near[i], far[i - step]];
      g.fillTriangle(p.x, p.y, q.x, q.y, r.x, r.y);
    }
  };
  half(from, to, one, other, 1);
  half(to, from, other, one, 0);
}
/** A flat ring on the floor (or `h` over it), from `r0` to `r1` out. */
export const flatRing = (
  g: G,
  s: AuraStage,
  [r0, r1]: readonly [number, number],
  h: number,
  color: number,
  { from = 0, to = TAU, n = 24, alpha = 1 } = {},
) =>
  strip(
    g,
    line((a) => spot(s, a, r1, h), from, to, n),
    line((a) => spot(s, a, r0, h), from, to, n),
    color,
    alpha,
  );

/** The shade a thing on the floor throws, light falling from above. */
export const SHADE = 0x17132b;
/** The shadow on the floor round a thing `r` out: only what shows past
 *  it, the near side. */
export function floorShade(s: AuraStage, r: number, alpha = 0.3) {
  const at = (out: number, down: number) =>
    line(
      (a) => {
        const p = spot(s, a, out);
        return { x: p.x, y: p.y + down };
      },
      -0.25,
      Math.PI + 0.25,
      11,
    );
  strip(s.back, at(r + 3, 2), at(r - 6, 0), SHADE, alpha * 0.85);
}
/** The dark floor in the hole of a ring, `r` out. */
export const holeShade = (s: AuraStage, r: number, alpha = 0.6) =>
  void s.back
    .fillStyle(SHADE, alpha)
    .fillEllipse(s.x, s.y, r * 2, r * 2 * s.flat, 18);

/** A round spot with only the corners its size needs. */
export const dot = (g: G, p: Pt, r: number, color: number, alpha = 1) =>
  g.fillStyle(color, alpha).fillEllipse(p.x, p.y, r * 2, r * 2, r > 4 ? 14 : 8);

/** A circle's corners as directions from its middle. */
export const circle = (n: number): Pt[] =>
  Array.from({ length: n }, (_, i) => ({
    x: Math.cos((i / n) * TAU),
    y: Math.sin((i / n) * TAU),
  }));
/** A match blends between few corners; a 2D canvas needs a rounder edge, and
 *  more steps to look as soft. */
const GLOW = { few: circle(10), round: circle(24), steps: 9 };
/** Soft light round `p`: strongest in its middle, gone at `r`. `flat` when it
 *  lies on the floor. */
export function glow(
  g: G,
  p: Pt,
  r: number,
  color: number,
  alpha: number,
  flat = 1,
) {
  const ring = (of: Pt[], out: number) =>
    [...of, of[0]].map((c) => ({
      x: p.x + c.x * out,
      y: p.y + c.y * out * flat,
    }));
  if (!drawsTriangles(g)) {
    blend(
      g,
      [
        [ring(GLOW.round, 0.1), [color, alpha]],
        [ring(GLOW.round, r), [color, 0]],
      ],
      GLOW.steps,
    );
    return;
  }
  g.fillGradientStyle(color, color, color, color, alpha, 0, 0, 0);
  const rim = ring(GLOW.few, r);
  for (let i = 1; i < rim.length; i++)
    g.fillTriangle(p.x, p.y, rim[i - 1].x, rim[i - 1].y, rim[i].x, rim[i].y);
}

/** A glint, `k` of its full strength: a small four-pointed star. */
export function glint(g: G, p: Pt, r: number, k: number, color = 0xffffff) {
  if (k <= 0.01) return;
  const q = r * (0.55 + 0.45 * k),
    w = q * 0.2;
  g.fillStyle(color, 0.95 * k)
    .fillTriangle(p.x - w, p.y, p.x + w, p.y, p.x, p.y - q)
    .fillTriangle(p.x - w, p.y, p.x + w, p.y, p.x, p.y + q)
    .fillTriangle(p.x, p.y - w, p.x, p.y + w, p.x - q * 0.8, p.y)
    .fillTriangle(p.x, p.y - w, p.x, p.y + w, p.x + q * 0.8, p.y);
}
/** 0 to 1 to 0 while `at` (in turns) passes 0, and 0 the rest of the way:
 *  how strongly something shows that comes round once a turn. */
export function passing(at: number, width: number) {
  const d = Math.abs(at - Math.round(at));
  return d >= width ? 0 : (0.5 + 0.5 * Math.cos((d / width) * Math.PI)) ** 1.5;
}
