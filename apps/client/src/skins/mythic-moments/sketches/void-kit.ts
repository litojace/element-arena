import { hash, lerpColor, mix } from "../../fx-timing";
import { aboveFloor, faded } from "../../signature/pens";
import {
  contactShadow,
  limb,
  solidShape,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "../../signature/shapes";
import type { VoidTone } from "../void-tone";

/** What the two directions of each Void Knight scene are built with
 *  (sketches: one of the two is finished once the owner has picked). */
export const STONE = {
  ink: 0x0b0a12,
  base: 0x3f3d54,
  lit: 0x7b7897,
  shade: 0x25233a,
};
export const STEEL = {
  ink: 0x07070d,
  base: 0x3a4159,
  lit: 0x8c97b8,
  shade: 0x1f2436,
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
/** One rune of the knights' own alphabet, by number, round (u, v). */
export function rune(i: number, u: number, v: number, k = 1): Uv[] {
  const shapes: Uv[][] = [
    [
      [-3, -4],
      [3, 0],
      [-3, 4],
    ],
    [
      [3, -4],
      [-3, 0],
      [3, 4],
    ],
    [
      [-3, 4],
      [0, -4],
      [3, 4],
    ],
    [
      [0, -5],
      [0, 5],
      [3.4, 1.6],
    ],
    [
      [-3, -3],
      [0, 4],
      [3, -3],
    ],
  ];
  return shapes[i % shapes.length].map(([a, b]) => [u + a * k, v + b * k]);
}

export interface Pillar {
  x: number;
  /** Its foot: further back on the floor is higher up the screen. */
  y: number;
  h: number;
  w: number;
  lean?: number;
  /** Its head is broken off, not a capital. */
  broken?: boolean;
}
/** A square pillar of black stone, `up` of the way out of the floor, its
 *  runes `on` alight. */
export function pillar(
  under: G,
  s: Stage,
  p: Pillar,
  up: number,
  on: number,
  tone: VoidTone,
  plain: boolean,
) {
  if (up <= 0) return;
  contactShadow(under, s, { x: p.x, y: p.y + 1, w: p.w * 1.7 }, up);
  const g = aboveFloor(under, s.at({ x: 0, y: p.y + 2 }).y),
    at = standing(s, { x: p.x, y: p.y + (1 - up) * (p.h + 6) }, p.lean ?? 0),
    w = p.w / 2,
    line = 1.6 * s.u,
    jag = 3 + 5 * hash(p.x),
    top: Uv[] = p.broken
      ? [
          [-w, p.h - jag],
          [-w * 0.5, p.h],
          [-w * 0.1, p.h - jag * 1.3],
          [w * 0.35, p.h - 2],
          [w, p.h - jag * 1.7],
        ]
      : [
          [-w, p.h],
          [w, p.h],
        ],
    at2 = (l: Uv[]) => placed(at, l);
  solidShape(g, at2([[-w, 0], ...top, [w, 0]]), STONE.base, STONE.ink, line);
  g.fillStyle(STONE.lit).fillPoints(
    at2([
      [-w + 0.8, 1],
      [-w + 0.8, top[0][1] - 1],
      [-w * 0.55, p.h - (p.broken ? 2.4 : 1)],
      [-w * 0.55, 1],
    ]),
    true,
  );
  g.fillStyle(STONE.shade).fillPoints(
    at2([
      [w * 0.45, 1],
      [w * 0.45, p.h - (p.broken ? jag : 1)],
      [w - 0.8, top[top.length - 1][1] - 1],
      [w - 0.8, 1],
    ]),
    true,
  );
  // Its base, and a capital where it still has one.
  for (const [v, tall] of p.broken
    ? [[0, 6]]
    : [
        [0, 6],
        [p.h - 1, 7],
      ]) {
    const e = w * 1.32;
    solidShape(
      g,
      at2([
        [-e, v],
        [-e, v + tall],
        [e, v + tall],
        [e, v],
      ]),
      STONE.base,
      STONE.ink,
      line,
    );
    g.fillStyle(STONE.lit).fillPoints(
      at2([
        [-e + 0.7, v + tall - 0.6],
        [e - 0.7, v + tall - 0.6],
        [e - 0.7, v + tall - 2.2],
        [-e + 0.7, v + tall - 2.2],
      ]),
      true,
    );
  }
  if (!plain)
    for (let v = 18; v < p.h - 9; v += 17)
      g.lineStyle(1 * s.u, STONE.ink, 0.7).strokePoints(
        at2([
          [-w, v],
          [w, v - 0.6],
        ]),
      );
  const n = Math.max(1, Math.floor((p.h - 16) / 17));
  runes(
    g,
    s,
    at,
    Array.from({ length: n }, (_, i) =>
      rune(i + Math.round(Math.abs(p.x)), 0, 14 + i * 17, 0.86),
    ),
    on,
    tone,
    0.8,
  );
}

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
