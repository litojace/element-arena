import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, mix, pop, span } from "../fx-timing";
import { faded } from "../signature/pens";
import {
  contactShadow,
  curveAt,
  limb,
  softPool,
  solidShape,
  stageAt,
  turned,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import type { DrawnVictory } from "../signature/victory";

/**
 * Hồn Việt's victory: a bamboo shoots up beside the winner and bends over
 * them, silk lanterns drop from it on their cords and light one by one.
 *
 * Seconds: grown by 0.45, lanterns hung by 0.7, all lit by 0.95; they sway
 * and it fades from 1.6.
 */
const LENGTH = 2;
const BAMBOO = {
  ink: 0x1d3a1c,
  base: 0x6fae45,
  lit: 0xb7dc74,
  shade: 0x3f7f35,
};
const GOLD = { ink: 0x6a3606, base: 0xf0b63a, lit: 0xffe89a };
const CANE: Pt[] = [
  { x: -66, y: 2 },
  { x: -70, y: -30 },
  { x: -68, y: -62 },
  { x: -54, y: -91 },
  { x: -24, y: -107 },
  { x: 14, y: -109 },
  { x: 48, y: -100 },
  { x: 76, y: -84 },
];
interface Silk {
  /** Where along the cane it hangs, how long its cord is, and its size. */
  k: number;
  cord: number;
  w: number;
  h: number;
  /** Its shape: how wide it is at `v` (0 top to 1 foot). */
  half: (v: number) => number;
  base: number;
  lit: number;
  shade: number;
  ink: number;
  on: number;
}
const LANTERNS: Silk[] = [
  {
    k: 0.49,
    cord: 12,
    w: 13,
    h: 25,
    half: (v) => Math.sin(Math.PI * mix(0.12, 0.94, v ** 0.8)) ** 0.7,
    base: 0xe5352f,
    lit: 0xff9a6a,
    shade: 0x9c1626,
    ink: 0x4a0b16,
    on: 0.68,
  },
  {
    k: 0.84,
    cord: 13,
    w: 16,
    h: 25,
    half: (v) => Math.sin(Math.PI * mix(0.14, 0.86, v)) ** 0.6,
    base: 0xffb52e,
    lit: 0xfff0a0,
    shade: 0xd97a18,
    ink: 0x6a3606,
    on: 0.78,
  },
  {
    k: 0.985,
    cord: 22,
    w: 13,
    h: 30,
    half: (v) => mix(0.28, 1, 1 - Math.abs(v * 2 - 0.86) / 1.14),
    base: 0x2fb5a4,
    lit: 0xb0fbe0,
    shade: 0x14756f,
    ink: 0x0b3a3c,
    on: 0.88,
  },
];

function cane(g: G, s: Stage, k: number, plain: boolean) {
  const n = 28,
    path = Array.from({ length: n + 1 }, (_, i) => curveAt(CANE, (k * i) / n)),
    at = path.map(s.at),
    wide = (u: number) => mix(4.6, 1.3, u * k) * s.u;
  solidShape(g, limb(at, wide, n), BAMBOO.base, BAMBOO.ink, 1.6 * s.u);
  const outer = limb(at, wide, n),
    inner = limb(at, (u) => wide(u) * 0.35, n);
  g.fillStyle(BAMBOO.lit).fillPoints(
    [...outer.slice(n + 1), ...inner.slice(n + 1).reverse()],
    true,
  );
  // Its joints, and a spray of leaves at every other one.
  for (let i = 1; i < 10; i++) {
    const u = i / 10;
    if (u > k) break;
    const p = curveAt(CANE, u),
      q = curveAt(CANE, u + 0.01),
      a = Math.atan2(q.y - p.y, q.x - p.x),
      o = s.at(p),
      w = mix(5.4, 2, u) * s.u,
      side = turned(o, a + Math.PI / 2);
    g.lineStyle(2 * s.u, BAMBOO.ink).strokePoints([side(-w, 0), side(w, 0)]);
    g.lineStyle(0.9 * s.u, BAMBOO.lit).strokePoints([
      turned(o, a + Math.PI / 2)(-w * 0.8, -1.2 * s.u),
      side(w * 0.8, -1.2 * s.u),
    ]);
    if (i % 2 || (plain && i > 6)) continue;
    const open = pop(span(k, u, u + 0.2));
    for (const [d, l] of [
      [-2.2, 15],
      [-1.5, 19],
      [-0.8, 14],
    ] as const)
      leaf(g, s, o, a + d, l * open);
  }
}
function leaf(g: G, s: Stage, o: Pt, a: number, l: number) {
  if (l <= 0) return;
  const p = turned(o, a, s.u);
  solidShape(
    g,
    [p(0, 0), p(l * 0.35, -2.6), p(l, 0.6), p(l * 0.35, 2.2)],
    BAMBOO.base,
    BAMBOO.ink,
    0.9 * s.u,
  );
  g.fillStyle(BAMBOO.shade).fillPoints(
    [p(0, 0), p(l, 0.6), p(l * 0.35, 2.2)],
    true,
  );
}

function lantern(
  g: G,
  s: Stage,
  l: Silk,
  i: number,
  t: number,
  plain: boolean,
) {
  const down = pop(span(t, 0.38 + i * 0.07, 0.62 + i * 0.07));
  if (down <= 0) return;
  const from = s.at(curveAt(CANE, l.k)),
    a =
      0.13 * Math.sin(t * 4.2 + i * 1.7) * (1 + 1.4 * (1 - span(t, 0.5, 1.2))),
    p = turned(from, a, s.u),
    top = l.cord * down,
    on = smoothstep(l.on, l.on + 0.14, t),
    glow = on * (0.92 + 0.08 * Math.sin(t * 9 + i * 2)),
    side = (v: number, share: number): Pt =>
      p(l.half(v) * l.w * share, top + 3 + v * l.h),
    steps = Array.from({ length: 11 }, (_, q) => q / 10),
    shape = [
      ...steps.map((v) => side(v, 1)),
      ...[...steps].reverse().map((v) => side(v, -1)),
    ],
    c = p(0, top + 3 + l.h / 2);
  // Its light in the air, brightest at the silk.
  for (const r of plain ? [1.7] : [2.3, 1.9, 1.5])
    g.fillStyle(l.lit, (plain ? 0.2 : 0.13) * glow).fillEllipse(
      c.x,
      c.y,
      l.w * 2 * r * s.u,
      l.h * r * s.u,
      26,
    );
  g.lineStyle(1.4 * s.u, GOLD.ink).strokePoints([p(0, 0), p(0, top)]);
  // Tassel: a knot and threads, trailing the swing.
  const foot = top + 3 + l.h,
    q = turned(p(0, foot + 3), a * 1.8, s.u);
  for (const d of [-0.16, -0.05, 0.06, 0.17])
    g.lineStyle(1.7 * s.u, l.shade).strokePoints([
      q(0, 1),
      q(Math.sin(d) * 13, 13),
    ]);
  solidShape(g, shape, l.shade, l.ink, 1.5 * s.u);
  g.fillStyle(l.base, mix(0.55, 1, on)).fillPoints(shape, true);
  // Lit from inside: the middle glows, the ribs are dark lines round it.
  for (const [w, al] of [
    [0.74, 0.35],
    [0.48, 0.5],
    [0.24, 0.6],
  ])
    g.fillStyle(l.lit, al * glow).fillPoints(
      [
        ...steps.map((v) => side(v, w)),
        ...[...steps].reverse().map((v) => side(v, -w)),
      ],
      true,
    );
  g.lineStyle(0.9 * s.u, l.ink, 0.6);
  for (const w of plain ? [0] : [-0.62, 0, 0.62])
    g.strokePoints(steps.map((v) => side(v, w)));
  for (const [y, w] of [
    [top + 1.4, l.half(0) * l.w + 1.5],
    [foot, l.half(1) * l.w + 1.2],
  ])
    solidShape(
      g,
      [p(-w, y - 1.6), p(w, y - 1.6), p(w, y + 1.6), p(-w, y + 1.6)],
      GOLD.base,
      GOLD.ink,
      1.1 * s.u,
    );
}

/** Apricot petals off the leaves, rocking down. */
function petals(g: G, s: Stage, t: number) {
  for (let i = 0; i < 9; i++) {
    const k = span(t, 0.55 + 0.6 * hash(i), 1.55 + 0.45 * hash(i));
    if (k <= 0 || k >= 1) continue;
    const from = curveAt(CANE, 0.35 + 0.62 * hash(i + 9)),
      p = turned(
        s.at({
          x: from.x + 7 * Math.sin(k * 7 + i * 2),
          y: mix(from.y, -4, k),
        }),
        k * 6 + i,
        s.u,
      );
    g.fillStyle(0xffd84a, Math.min(1, k * 5, (1 - k) * 4)).fillPoints(
      [p(-3, 0), p(0, -2), p(3, 0), p(0, 1.6)],
      true,
    );
  }
}

export const SILK_LANTERNS: DrawnVictory = {
  length: LENGTH,
  still: 1.2,
  reach: { w: 190, h: 116, feet: 6 },
  draw(under, x, y, sc, t, flat = WORLD_ART.groundY, plain = false) {
    const s = stageAt(x, y, sc),
      a = 1 - smoothstep(1.6, LENGTH, t),
      g = faded(under, a);
    contactShadow(g, s, { x: -66, y: 0, w: 15 }, span(t, 0, 0.2));
    for (const l of LANTERNS) {
      const p = curveAt(CANE, l.k);
      softPool(
        g,
        s,
        { x: p.x, y: 0, w: 58, flat },
        l.lit,
        0.32 * smoothstep(l.on, l.on + 0.2, t),
        plain ? 3 : 6,
      );
    }
    cane(g, s, easeOut(span(t, 0, 0.45)), plain);
    if (!plain) petals(g, s, t);
    for (const [i, l] of LANTERNS.entries()) lantern(g, s, l, i, t, plain);
  },
};
