// Water as Tidelotl's ideas use it: the pool it sits in, a jet, and foam.
import {
  dot,
  inside,
  line,
  linear,
  radial,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import {
  seeded,
  smooth,
} from "../../../../apps/client/src/boss-redesign/kit/color";
import type { Pt } from "../../../../apps/client/src/boss-redesign/kit/view";
import { floorShade } from "../floor";
import { drop } from "./lotl";

/** The puddle that comes with it: a deep middle, light in it, a lace of foam. */
export function pool(ctx: Ctx, rx: number, ry: number, y = 4) {
  floorShade(ctx, 0, y + 8, rx * 1.25, ry * 1.5, "#0a3440", 0.5);
  const edge = new Path2D();
  for (let i = 0; i <= 140; i++) {
    const a = (i / 140) * Math.PI * 2,
      r = 1 + 0.035 * Math.sin(a * 4 + 0.6) + 0.028 * Math.sin(a * 7 + 2);
    edge.lineTo(Math.cos(a) * rx * r, y + Math.sin(a) * ry * r);
  }
  edge.closePath();
  line(ctx, edge, "#0a4a5c", 5.6);
  line(ctx, edge, "#f2fffb", 3);
  inside(ctx, edge, () => {
    ctx.save();
    ctx.translate(0, y);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = radial(ctx, { x: 0, y: 0 }, rx * 1.05, [
      [0, "#0b5a70"],
      [0.55, "#157f92"],
      [0.85, "#35b4b8"],
      [1, "#8fe9dd"],
    ]);
    ctx.fillRect(-rx * 1.1, -rx * 1.1, rx * 2.2, rx * 2.2);
    ctx.restore();
    const rand = seeded(5);
    for (const k of [0.9, 0.78]) {
      const ring = new Path2D();
      for (let i = 0; i <= 90; i++) {
        const a = (i / 90) * Math.PI * 2;
        ring.lineTo(
          Math.cos(a) * rx * (k + 0.02 * Math.sin(a * 6 + k * 9)),
          y + Math.sin(a) * ry * (k + 0.03 * Math.sin(a * 5)),
        );
      }
      line(ctx, ring, `rgba(226,255,250,${k > 0.8 ? 0.75 : 0.35})`, 2);
    }
    for (let i = 0; i < 26; i++) {
      const a = rand() * Math.PI * 2,
        r = 0.8 + rand() * 0.16;
      dot(
        ctx,
        Math.cos(a) * rx * r,
        y + Math.sin(a) * ry * r,
        1.4 + rand() * 3.4,
        1 + rand() * 1.6,
        "rgba(255,255,255,0.9)",
      );
    }
  });
}

/** A stream that arcs from `from` down to the pool, and splashes there. */
export function stream(ctx: Ctx, from: Pt, to: Pt) {
  const n = 24,
    dx = to.x - from.x,
    dy = to.y - from.y,
    /** It leaves flat, and falls faster and faster. */
    at = (t: number) => ({
      x: from.x + dx * (1 - (1 - t) ** 2.1),
      y: from.y + dy * t ** 1.7,
    }),
    edge = (s: number) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const t = i / n,
          a = at(Math.max(0, t - 0.02)),
          b = at(Math.min(1, t + 0.02)),
          l = Math.hypot(b.x - a.x, b.y - a.y) || 1,
          p = at(t),
          wide = 3.4 + 3.6 * smooth(0, 0.8, t) + Math.sin(t * 17) * 0.7;
        return {
          x: p.x + (-(b.y - a.y) / l) * wide * s,
          y: p.y + ((b.x - a.x) / l) * wide * s,
        };
      }),
    shape = new Path2D();
  [...edge(-1), ...edge(1).reverse()].forEach((q, i) =>
    i ? shape.lineTo(q.x, q.y) : shape.moveTo(q.x, q.y),
  );
  shape.closePath();
  // Where it lands: rings, and a low crown of drops.
  for (const [k, a] of [
    [30, 0.5],
    [19, 0.9],
  ]) {
    const ring = new Path2D();
    ring.ellipse(to.x, to.y, k, k * 0.32, 0, 0, Math.PI * 2);
    line(ctx, ring, `rgba(255,255,255,${a})`, 2.4);
  }
  line(ctx, shape, "#0a4a5c", 4.6);
  ctx.fillStyle = linear(ctx, from, to, [
    [0, "#effffd"],
    [0.35, "#a5f0f2"],
    [1, "#5accd8"],
  ]);
  ctx.fill(shape);
  const shine = new Path2D();
  edge(0.45)
    .slice(1, 19)
    .forEach((q, i) => (i ? shine.lineTo(q.x, q.y) : shine.moveTo(q.x, q.y)));
  line(ctx, shine, "rgba(255,255,255,0.95)", 1.9);
  for (const [x, y, r] of [
    [-12, 0, 5],
    [10, 1, 5.4],
    [0, 3, 6.4],
    [-5, -3, 4],
    [6, -4, 3.6],
  ])
    dot(ctx, to.x + x, to.y + y, r, r * 0.72, "#f6fffd");
  drop(ctx, to.x - 19, to.y - 14, 3.4, 0.5);
  drop(ctx, to.x + 18, to.y - 17, 3, -0.5);
  drop(ctx, to.x - 9, to.y - 24, 2.4, 0.2);
}
