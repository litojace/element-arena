import { smoothstep } from "../../../animation/fade-curves";
import { easeIn, easeOut, mix, span } from "../../fx-timing";
import { faded } from "../../signature/pens";
import {
  contactShadow,
  curveAt,
  cutStar,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "../../signature/shapes";
import {
  brokenRound,
  drawShard,
  goldSeams,
  PORCELAIN,
  type GoldTone,
} from "../porcelain";
import type { MythicScene } from "../scene";
import { goldBranch } from "./gold-kit";

/**
 * Mended plate, direction B: the plates that roll in. A whole dinner set rolls
 * in on its rims from both sides, bumps and cracks; gold runs from the great
 * plate in the middle out to the small ones and mends them all, and joins them
 * in one garland. Then they roll off home.
 */
const LENGTH = 2.6;
const BUMP = 0.5;
interface Dish {
  x: number;
  y: number;
  r: number;
  broken: ReturnType<typeof brokenRound>;
  motif: number;
}
const DISHES: Dish[] = [
  { x: 146, y: -31, r: 25, broken: brokenRound(5, 21), motif: 5 },
  { x: -146, y: -31, r: 25, broken: brokenRound(5, 34), motif: 5 },
  { x: 95, y: -18, r: 37, broken: brokenRound(6, 12), motif: 6 },
  { x: -95, y: -18, r: 37, broken: brokenRound(6, 47), motif: 6 },
  { x: 0, y: -2, r: 56, broken: brokenRound(8, 3), motif: 8 },
];
const ring = (r: number, n = 40): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => ({
    x: Math.sin((i / n) * TAU) * r,
    y: -Math.cos((i / n) * TAU) * r,
  }));
const dot = (g: G, c: Pt, r: number) =>
  g.fillEllipse(c.x, c.y, r * 2, r * 2, 12);

function dish(
  under: G,
  s: Stage,
  d: Dish,
  t: number,
  tone: GoldTone,
  plain: boolean,
) {
  const way = Math.sign(d.x) || 1,
    far = Math.abs(d.x) / 146,
    // Rolls in, bumps, rocks and stands; at the end it rolls off again.
    came = easeOut(span(t, 0.02 + 0.06 * far, BUMP)),
    off = d.x ? easeIn(span(t, 2.0, LENGTH)) : 0,
    x = d.x + way * (d.x ? 30 : -96) * (1 - came) + way * 34 * off,
    rock =
      0.09 *
      Math.sin((t - BUMP) * 17) *
      Math.exp(-4.6 * Math.max(0, t - BUMP)) *
      (t > BUMP ? 1 : 0),
    turn = (x - d.x) / d.r + rock * way,
    hop =
      t > BUMP
        ? 5 * Math.abs(Math.sin((t - BUMP) * 13)) * Math.exp(-7 * (t - BUMP))
        : 0,
    g = faded(under, smoothstep(0, 0.35, came)),
    c = { x, y: d.y - d.r - hop },
    own: Stage = {
      ...s,
      at: (p) =>
        s.at({
          x: c.x + (p.x * Math.cos(turn) - p.y * Math.sin(turn)) * d.r,
          y: c.y + (p.x * Math.sin(turn) + p.y * Math.cos(turn)) * d.r,
        }),
    },
    mendAt = 0.64 + far * 0.34,
    glow = Math.sin(Math.PI * span(t, mendAt, mendAt + 0.7)),
    k = d.r / 56;
  contactShadow(g, s, { x, y: d.y, w: d.r * 0.95 }, 0.9);
  // Its thickness, seen past the face on the shaded side.
  const rim = (dx: number, dy: number) =>
    ring(1).map((p) => {
      const q = own.at(p);
      return { x: q.x + dx * s.u, y: q.y + dy * s.u };
    });
  solidShape(g, rim(2.2, 0.8), PORCELAIN.shade, PORCELAIN.ink, 1.5 * s.u);
  if (t < BUMP)
    solidShape(g, rim(0, 0), PORCELAIN.white, PORCELAIN.ink, 1.3 * s.u);
  else
    for (const p of d.broken.pieces)
      drawShard(g, own, p.pts, p.dark * 0.8, plain, 1.1);
  // The well of the plate, its painted border and its flower.
  const o = own.at({ x: 0, y: 0 });
  g.fillStyle(PORCELAIN.shade, 0.55).fillEllipse(
    o.x,
    o.y,
    2 * 0.62 * d.r * s.u,
    2 * 0.62 * d.r * s.u,
    32,
  );
  g.fillStyle(PORCELAIN.white).fillEllipse(
    o.x + 1.4 * k * s.u,
    o.y + 1.6 * k * s.u,
    2 * 0.58 * d.r * s.u,
    2 * 0.58 * d.r * s.u,
    32,
  );
  g.lineStyle(2.4 * k * s.u, tone.light, 0.95).strokePoints(
    ring(0.86).map(own.at),
    true,
    true,
  );
  for (let i = 0; i < d.motif * 2; i++) {
    const a = (i / (d.motif * 2)) * TAU,
      at = (r: number, da: number) =>
        own.at({ x: Math.cos(a + da) * r, y: Math.sin(a + da) * r });
    g.fillStyle(tone.light, 0.9).fillPoints(
      [at(0.8, 0), at(0.73, 0.09), at(0.65, 0), at(0.73, -0.09)],
      true,
    );
  }
  for (let i = 0; i < d.motif; i++) {
    const a = (i / d.motif) * TAU,
      at = (r: number, da: number) =>
        own.at({ x: Math.cos(a + da) * r, y: Math.sin(a + da) * r });
    if (!plain)
      g.fillStyle(tone.light, 0.8).fillPoints(
        [at(0.1, 0), at(0.32, 0.34), at(0.5, 0), at(0.32, -0.34)],
        true,
      );
  }
  g.fillStyle(PORCELAIN.gilt);
  dot(g, o, 0.12 * d.r * s.u);
  // The crack, then the gold in it.
  if (t > BUMP) {
    g.lineStyle(1.5 * s.u, PORCELAIN.ink, 0.9);
    for (const l of d.broken.seams) g.strokePoints(l.map(own.at));
  }
  goldSeams(
    g,
    own,
    d.broken.seams,
    easeOut(span(t, mendAt, mendAt + 0.36)),
    glow,
    tone,
    mix(0.5, 0.72, k),
  );
  goldSeams(
    g,
    own,
    [ring(1).slice(0, 21), ring(1).slice(20).reverse()],
    easeOut(span(t, mendAt + 0.12, mendAt + 0.42)),
    glow,
    tone,
    mix(0.6, 0.85, k),
  );
}

export const PLATE_B: MythicScene<GoldTone> = {
  length: LENGTH,
  still: 1.7,
  reach: { w: 348, h: 140, feet: 0.84 },
  draw(under, _front, x, y, sc, t, flat, plain, tone) {
    const s = stageAt(x, y, sc),
      a = 1 - smoothstep(2.2, LENGTH, t),
      g = faded(under, a),
      join = easeOut(span(t, 1.15, 1.6)) * (1 - smoothstep(1.95, 2.1, t)),
      glow = Math.sin(Math.PI * span(t, 0.6, 1.7));
    softPool(
      under,
      s,
      { x: 0, y: 0, w: 130, flat },
      tone.light,
      0.35 * glow * a,
      plain ? 4 : 8,
    );
    // The garland, behind them: a scroll of gold from rim to rim.
    for (const way of [-1, 1]) {
      const line = [
        { x: way * 26, y: -98 },
        { x: way * 58, y: -110 },
        { x: way * 96, y: -101 },
        { x: way * 126, y: -84 },
        { x: way * 150, y: -88 },
        { x: way * 166, y: -72 },
      ];
      goldBranch(
        faded(g, 1 - smoothstep(1.95, 2.1, t)),
        s,
        line,
        join,
        4.4,
        tone,
        glow,
      );
      for (const [i, k] of [0.24, 0.42, 0.62, 0.84].entries()) {
        const on = smoothstep(k, k + 0.12, join);
        if (on <= 0) continue;
        const c = curveAt(line, k),
          curl = Array.from({ length: 12 }, (_, j) => {
            const an = (i % 2 ? 1 : -1) * way * (j / 11) * 4.6 + Math.PI / 2,
              r = mix(9, 2, j / 11) * on;
            return s.at({
              x: c.x + Math.cos(an) * r,
              y: Math.max(-112, c.y + (i % 2 ? 7 : -5) + Math.sin(an) * r),
            });
          });
        g.lineStyle(4 * s.u, PORCELAIN.giltDark, on).strokePoints(curl);
        g.lineStyle(2.2 * s.u, PORCELAIN.gilt, on).strokePoints(curl);
      }
    }
    for (const d of DISHES) dish(g, s, d, t, tone, plain);
    for (const [i, [px, py, r]] of (
      [
        [-40, -96, 18],
        [-120, -52, 13],
        [122, -52, 13],
      ] as const
    ).entries()) {
      const k = Math.sin(Math.PI * span(t, 1.3 + 0.12 * i, 1.75 + 0.12 * i)),
        p = s.at({ x: px, y: py });
      cutStar(
        g,
        p.x,
        p.y,
        r * k * s.u,
        { ink: PORCELAIN.giltDark, lit: 0xffffff, shade: PORCELAIN.gilt },
        k,
      );
    }
  },
};
