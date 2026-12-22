// Prismell's heart: a cut gem in a gold setting, pale while it is shielded,
// blazing once the light has reached it. And the shield over it.
import { dot, inside, line, linear, wash, type Ctx } from "../kit/brush";
import { alpha, tone } from "../kit/color";
import type { Box } from "./body";
import type { Materials } from "./palette";

export const HEART_BOX: Box = [-22, -22, 22, 22];
export const SHIELD_BOX: Box = [-27, -27, 27, 27];
const S = 12.5;
const at = (x: number, y: number) => ({ x: x * S, y: y * S });

function outline() {
  const p = new Path2D();
  p.moveTo(0, S * 0.98);
  p.bezierCurveTo(-S * 0.4, S * 0.6, -S * 1.06, S * 0.2, -S, -S * 0.32);
  p.bezierCurveTo(-S * 0.94, -S * 0.9, -S * 0.25, -S, 0, -S * 0.48);
  p.bezierCurveTo(S * 0.25, -S, S * 0.94, -S * 0.9, S, -S * 0.32);
  p.bezierCurveTo(S * 1.06, S * 0.2, S * 0.4, S * 0.6, 0, S * 0.98);
  p.closePath();
  return p;
}
/** The cut: the table in the middle, and the facets round it. */
const TABLE = [
    at(-0.5, -0.36),
    at(0, -0.16),
    at(0.5, -0.36),
    at(0.42, 0.12),
    at(0, 0.5),
    at(-0.42, 0.12),
  ],
  EDGE = [
    at(-0.8, -0.86),
    at(0, -0.6),
    at(0.8, -0.86),
    at(1.05, 0.2),
    at(0, 1.1),
    at(-1.05, 0.2),
  ];

export function paintHeart(ctx: Ctx, open: boolean, m: Materials) {
  const p = outline(),
    glass = open ? m.heartLit : m.heart;
  if (open)
    wash(
      ctx,
      0,
      0,
      20,
      20,
      alpha(m.heartLit[1], 0.75),
      alpha(m.heartLit[1], 0),
    );
  ctx.fillStyle = linear(ctx, at(-0.8, -0.9), at(0.6, 0.9), [
    [0, tone(glass, 0.95)],
    [1, tone(glass, 0.2)],
  ]);
  ctx.fill(p);
  inside(ctx, p, () => {
    TABLE.forEach((a, i) => {
      const j = (i + 1) % TABLE.length,
        facet = new Path2D();
      facet.moveTo(a.x, a.y);
      facet.lineTo(TABLE[j].x, TABLE[j].y);
      facet.lineTo(EDGE[j].x, EDGE[j].y);
      facet.lineTo(EDGE[i].x, EDGE[i].y);
      facet.closePath();
      ctx.fillStyle = tone(glass, [0.9, 0.78, 0.35, 0.12, 0.3, 0.68][i], 0.8);
      ctx.fill(facet);
      line(ctx, facet, alpha(m.gleam, 0.75), 0.7);
    });
    wash(
      ctx,
      0,
      0,
      S * 0.75,
      S * 0.7,
      alpha(m.gleam, open ? 1 : 0.8),
      alpha(m.gleam, 0),
    );
  });
  line(ctx, p, tone(m.gold, 0.3), 2.6);
  line(ctx, p, tone(m.gold, 0.8), 1.3);
  dot(ctx, -S * 0.55, -S * 0.52, 2.6, 1.5, alpha(m.gleam, 0.95), -0.6);
}
/** Six-sided crystal, set in gold: while it stands, the heart is safe. */
export function paintShield(ctx: Ctx, m: Materials) {
  const R = 20,
    corner = (i: number, k = 1) => {
      const a = ((i % 6) * Math.PI) / 3 + Math.PI / 6;
      return { x: Math.cos(a) * R * k, y: Math.sin(a) * R * k };
    },
    ring = (k: number) => {
      const p = new Path2D();
      for (let i = 0; i < 6; i++) {
        const q = corner(i, k);
        if (i) p.lineTo(q.x, q.y);
        else p.moveTo(q.x, q.y);
      }
      p.closePath();
      return p;
    };
  const whole = ring(1);
  ctx.lineJoin = "round";
  ctx.fillStyle = linear(ctx, { x: -14, y: -16 }, { x: 14, y: 16 }, [
    [0, alpha(m.gleam, 0.62)],
    [0.5, tone(m.chambers[4], 0.8, 0.24)],
    [1, tone(m.chambers[4], 0.45, 0.5)],
  ]);
  ctx.fill(whole);
  for (let i = 0; i < 6; i++) {
    const [a, b, c, d] = [
        corner(i),
        corner(i + 1),
        corner(i + 1, 0.76),
        corner(i, 0.76),
      ],
      bevel = new Path2D();
    bevel.moveTo(a.x, a.y);
    for (const q of [b, c, d]) bevel.lineTo(q.x, q.y);
    bevel.closePath();
    ctx.fillStyle = alpha(m.gleam, [0.15, 0.1, 0.3, 0.7, 0.6, 0.35][i]);
    ctx.fill(bevel);
  }
  line(ctx, ring(0.76), alpha(m.gleam, 0.8), 0.9);
  line(ctx, whole, tone(m.gold, 0.35), 2.8);
  line(ctx, whole, tone(m.gold, 0.85), 1.4);
}
