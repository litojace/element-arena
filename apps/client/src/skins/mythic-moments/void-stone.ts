import { hash, lerpColor, mix } from "../fx-timing";
import { aboveFloor, faded } from "../signature/pens";
import {
  contactShadow,
  limb,
  solidShape,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import type { VoidTone } from "./void-tone";

/** What the Void Knights' scenes are built of: black stone and black steel,
 *  lit from the upper left, with runes cut in them. */
export const STONE = {
  ink: 0x0b0a12,
  base: 0x3f3d54,
  lit: 0x7b7897,
  shade: 0x25233a,
};
/** What a knight's blades are forged of: the metal of its armor
 *  (skins/tailored/armor/steel.ts). */
export interface Metal {
  ink: number;
  base: number;
  lit: number;
  shade: number;
}
export const STEEL: Metal = {
  ink: 0x07070d,
  base: 0x3a425a,
  lit: 0x95a1c6,
  shade: 0x1f2436,
};
/** The same metal straight from the fire: warm. */
export const IRON: Metal = {
  ink: 0x0c0608,
  base: 0x4a3a3b,
  lit: 0xa98d86,
  shade: 0x271a1d,
};
export type Uv = [number, number];
export type Place = (u: number, v: number) => Pt;

/** A thing's own space on the floor: its foot at `foot`, `v` up it, leaning
 *  `turn` from upright, `size` of its drawn size. */
export const standing =
  (s: Stage, foot: Pt, turn = 0, size = 1): Place =>
  (u, v) =>
    s.at({
      x: foot.x + (u * Math.cos(turn) + v * Math.sin(turn)) * size,
      y: foot.y + (u * Math.sin(turn) - v * Math.cos(turn)) * size,
    });
export const placed = (at: Place, l: Uv[]) => l.map(([u, v]) => at(u, v));
/** Half an outline, mirrored to a whole one. */
export const both = (l: Uv[]): Uv[] => [
  ...l,
  ...[...l].reverse().map(([u, v]): Uv => [-u, v]),
];

/** The void beyond a way through: dark at its rim, a light far inside, arms
 *  of light turning into it. `clip` keeps it to the opening. */
export function theVoid(
  g: G,
  s: Stage,
  mid: Pt,
  w: number,
  h: number,
  tone: VoidTone,
  t: number,
  plain: boolean,
) {
  const c = s.at(mid),
    oval = (k: number, color: number) =>
      g
        .fillStyle(color)
        .fillEllipse(c.x, c.y, w * 2 * k * s.u, h * 2 * k * s.u, 40),
    dark = 0x08060f;
  oval(1, lerpColor(tone.rune, dark, 0.86));
  for (const [k, m] of plain
    ? [
        [0.78, 0.6],
        [0.48, 0.2],
      ]
    : [
        [0.88, 0.74],
        [0.74, 0.56],
        [0.58, 0.34],
        [0.42, 0.12],
      ])
    oval(k, lerpColor(tone.rune, dark, m));
  oval(0.26, lerpColor(tone.rune, tone.hot, 0.65));
  const arms = plain ? 4 : 8;
  for (let i = 0; i < arms; i++) {
    const line = Array.from({ length: 6 }, (_, j) => {
      const q = j / 5,
        an = (i / arms) * TAU + q * 2.3 - t * 2.4,
        r = mix(0.96, 0.2, q);
      return {
        x: c.x + Math.cos(an) * w * r * s.u,
        y: c.y + Math.sin(an) * h * r * s.u,
      };
    });
    g.fillStyle(tone.hot, 0.7).fillPoints(
      limb(
        line,
        (k) =>
          (i % 2 ? 2 : 3.4) * Math.sin(Math.PI * Math.min(1, k + 0.08)) * s.u,
        9,
      ),
      true,
    );
  }
}

/** Runes cut in stone, `on` alight: `at` places each stroke. */
export function runes(
  g: G,
  s: Stage,
  at: Place,
  strokes: Uv[][],
  on: number,
  tone: VoidTone,
  wide = 1,
) {
  for (const stroke of strokes) {
    const pts = placed(at, stroke);
    g.lineStyle(3.2 * wide * s.u, STONE.ink, 0.75).strokePoints(pts);
    if (on <= 0) continue;
    g.lineStyle(4.2 * wide * s.u, tone.rune, 0.55 * on).strokePoints(pts);
    g.lineStyle(1.8 * wide * s.u, tone.hot, on).strokePoints(pts);
  }
}
/** A dot of a mark, about as tall as the light round it is wide. */
export const dot = (u: number, v: number): Uv[] => [
  [u, v - 1.5],
  [u, v + 1.5],
];
/** A bar of a mark, straight up. */
export const upright = (u: number, v = 0, half = 4.4): Uv[] => [
  [u, v - half],
  [u, v + half],
];
const level = (u: number, v: number, half = 1.9): Uv[] => [
  [u - half, v],
  [u + half, v],
];
/**
 * The knights' own marks, made up for the game: bars, dots, dashes and a
 * diamond, far enough apart that their light never joins them on a phone.
 * None is a letter of a real script. An open bend reads as one at once
 * (Kaunan), and so does a branch on a stave (Laguz), a bare diamond (Ingwaz),
 * a dot whose light bridges two bars (H) or a ring between them (IOI).
 * All slant one way: two that lean apart make a bend one above the other.
 */
export const MARKS: readonly Uv[][][] = [
  // A dot between two bars.
  [upright(-5.8), dot(0, 0), upright(5.8)],
  // A dash, a dot low on one side and high on the other.
  [dot(-4.6, -5.2), level(0, 0, 2.6), dot(4.6, 5.2)],
  // Three dashes, a step up each.
  [level(-3, -4.6), level(0, 0), level(3, 4.6)],
  // A small solid diamond, a bar low on one side and high on the other.
  [
    upright(-5.6, -2.6, 2.6),
    [
      [-1.3, 0],
      [0, 2],
      [1.3, 0],
      [0, -2],
      [-1.3, 0],
    ],
    upright(5.6, 2.6, 2.6),
  ],
  // Two short bars, one low and one high.
  [upright(-2.8, -2.4, 2.8), upright(2.8, 2.4, 2.8)],
];
/** One of the knights' marks, by number, round (u, v): its strokes. */
export const rune = (i: number, u: number, v: number, k = 1): Uv[][] =>
  MARKS[i % MARKS.length].map((stroke) =>
    stroke.map(([a, b]): Uv => [u + a * k, v + b * k]),
  );

/** A loose block, turned by `a`: a lit top left, a shaded foot. */
export function chunk(
  g: G,
  s: Stage,
  c: Pt,
  r: number,
  a: number,
  seed: number,
  alpha = 1,
  tone = STONE,
) {
  if (alpha <= 0 || r <= 0) return;
  const pen = faded(g, alpha),
    n = 6,
    pts = Array.from({ length: n }, (_, i) => {
      const an = (i / n) * TAU + a,
        l = r * (0.78 + 0.4 * hash(seed + i));
      return s.at({ x: c.x + Math.cos(an) * l, y: c.y + Math.sin(an) * l });
    }),
    m = s.at(c);
  solidShape(pen, pts, tone.base, tone.ink, 1.3 * s.u);
  const facet = (want: (p: Pt) => boolean, color: number) => {
    const some = pts
      .filter(want)
      .map((p) => ({ x: mix(m.x, p.x, 0.92), y: mix(m.y, p.y, 0.92) }));
    if (some.length > 1) pen.fillStyle(color).fillPoints([m, ...some], true);
  };
  facet((p) => p.y - m.y < (m.x - p.x) * 0.9 - r * 0.15 * s.u, tone.lit);
  facet((p) => p.y - m.y > (m.x - p.x) * 0.9 + r * 0.35 * s.u, tone.shade);
}

/** Slabs of the floor, heaved up along a crack: `k` of the way, tilted away
 *  from (`from`), their inner edge lit by what is under them. */
export function heaved(
  g: G,
  s: Stage,
  {
    x,
    y,
    w,
    h,
    way,
  }: { x: number; y: number; w: number; h: number; way: number },
  k: number,
  on: number,
  tone: VoidTone,
) {
  if (k <= 0) return;
  contactShadow(g, s, { x, y: y + 1, w: w * 1.1 }, k);
  const pen = aboveFloor(g, s.at({ x: 0, y: y + 2.5 }).y),
    p = (u: number, v: number) => s.at({ x: x + way * u, y: y - v * k }),
    line = 1.4 * s.u;
  // The face toward us, then the top it lifts.
  solidShape(
    pen,
    [p(-w / 2, 0), p(-w / 2 + 2, h), p(w / 2, h * 0.3), p(w / 2 + 2, 0)],
    STONE.shade,
    STONE.ink,
    line,
  );
  solidShape(
    pen,
    [
      p(-w / 2 + 2, h),
      p(-w * 0.2, h + 5),
      p(w / 2 + 3, h * 0.3 + 4),
      p(w / 2, h * 0.3),
    ],
    STONE.lit,
    STONE.ink,
    line,
  );
  if (on > 0)
    pen
      .lineStyle(2.2 * s.u, tone.rune, on)
      .strokePoints([p(-w / 2 + 0.6, 0.6), p(-w / 2 + 2.2, h - 0.6)]);
}
