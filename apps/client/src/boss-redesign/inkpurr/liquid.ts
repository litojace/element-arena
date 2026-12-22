// Ink you could pour: a dark glossy fill with lilac currents turning in it,
// lit by the lantern along one edge and by the night sky along the other.
import { alpha, lerp, tone } from "../kit/color";
import {
  inside,
  line,
  linear,
  ribbon,
  through,
  wash,
  type Ctx,
} from "../kit/brush";
import type { Pt } from "../kit/view";
import type { Materials } from "./palette";

export interface Bounds {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
export const boundsOf = (points: Pt[]): Bounds => ({
  x0: Math.min(...points.map((p) => p.x)),
  y0: Math.min(...points.map((p) => p.y)),
  x1: Math.max(...points.map((p) => p.x)),
  y1: Math.max(...points.map((p) => p.y)),
});

/** The ink itself, before anything moves in it. */
export function pour(ctx: Ctx, shape: Path2D, b: Bounds, m: Materials) {
  const w = b.x1 - b.x0;
  ctx.fillStyle = linear(
    ctx,
    { x: b.x0 + w * 0.3, y: b.y0 },
    { x: b.x0 + w * 0.62, y: b.y1 },
    [
      [0, tone(m.ink, 0.62)],
      [0.3, tone(m.ink, 0.42)],
      [0.65, tone(m.ink, 0.24)],
      [1, tone(m.ink, 0.45)],
    ],
  );
  ctx.fill(shape);
}
/** Light on its edges: gold low on both sides, cool above. */
export function lightEdges(
  ctx: Ctx,
  shape: Path2D,
  b: Bounds,
  m: Materials,
  width: number,
) {
  const h = b.y1 - b.y0;
  inside(ctx, shape, () => {
    for (const [grow, strong] of [
      [2.6, 0.3],
      [1, 0.95],
    ]) {
      ctx.strokeStyle = linear(
        ctx,
        { x: b.x0, y: b.y0 + h * 0.05 },
        { x: b.x1, y: b.y1 },
        [
          [0, alpha(m.cool, strong)],
          [0.3, alpha(m.cool, strong * 0.55)],
          [0.5, alpha(m.warm, strong * 0.45)],
          [0.8, alpha(m.warm, strong)],
          [1, alpha(m.warm, strong * 0.8)],
        ],
      );
      ctx.lineWidth = width * grow * 2;
      ctx.stroke(shape);
    }
  });
}
/** A current: a tapering stroke of lighter ink with a bright thread in it. */
export function current(
  ctx: Ctx,
  points: Pt[],
  width: number,
  m: Materials,
  strength = 1,
) {
  const last = points.length - 1;
  const body = ribbon(
    points.map((p, i) => ({
      ...p,
      w: width * Math.pow(Math.sin(((i + 0.4) / (last + 0.8)) * Math.PI), 0.8),
    })),
  );
  ctx.fillStyle = alpha(m.flow, 0.62 * strength);
  ctx.fill(body);
  const from = Math.round(last * 0.18),
    to = Math.round(last * 0.7);
  line(
    ctx,
    through(
      points.slice(from, to).map((p) => ({ x: p.x, y: p.y - width * 0.35 })),
    ),
    alpha(m.bright, 0.7 * strength),
    Math.max(1, width * 0.28),
  );
}
/** An arc of a spiral, for the currents that turn in the belly. */
export function swirl(
  center: Pt,
  rx: number,
  ry: number,
  from: number,
  sweep: number,
  close = 0.55,
): Pt[] {
  return Array.from({ length: 22 }, (_, i) => {
    const t = i / 21,
      a = from + sweep * t,
      k = lerp(1, close, t);
    return {
      x: center.x + Math.cos(a) * rx * k,
      y: center.y + Math.sin(a) * ry * k,
    };
  });
}
/** A wet highlight: a crisp bean of light with a smaller one by it. */
export function gloss(
  ctx: Ctx,
  at: Pt,
  length: number,
  width: number,
  turn: number,
  m: Materials,
) {
  wash(
    ctx,
    at.x,
    at.y,
    length * 1.3,
    width * 2.6,
    alpha(m.bright, 0.4),
    alpha(m.bright, 0),
    turn,
  );
  const c = Math.cos(turn),
    s = Math.sin(turn),
    p = (u: number, v: number) => ({
      x: at.x + c * u - s * v,
      y: at.y + s * u + c * v,
    });
  line(
    ctx,
    through([
      p(-length * 0.6, width * 0.7),
      p(-length * 0.1, -width * 0.25),
      p(length * 0.55, width * 0.35),
    ]),
    alpha(m.gloss, 0.92),
    width,
  );
  line(
    ctx,
    through([p(length * 0.86, width * 0.95), p(length * 0.97, width * 1.25)]),
    alpha(m.gloss, 0.85),
    width * 0.72,
  );
}
/** A drip on its neck, from its root down. */
export function drip(
  ctx: Ctx,
  at: Pt,
  length: number,
  bead: number,
  m: Materials,
) {
  const p = new Path2D();
  const { x, y } = at,
    end = y + length;
  p.moveTo(x - bead * 1.5, y - 6);
  p.bezierCurveTo(
    x - bead * 0.7,
    y,
    x - bead * 0.42,
    y + length * 0.35,
    x - bead * 0.4,
    end - bead * 1.5,
  );
  p.bezierCurveTo(
    x - bead * 1.3,
    end - bead * 0.5,
    x - bead * 1.05,
    end + bead,
    x,
    end + bead,
  );
  p.bezierCurveTo(
    x + bead * 1.05,
    end + bead,
    x + bead * 1.3,
    end - bead * 0.5,
    x + bead * 0.4,
    end - bead * 1.5,
  );
  p.bezierCurveTo(
    x + bead * 0.42,
    y + length * 0.35,
    x + bead * 0.7,
    y,
    x + bead * 1.5,
    y - 6,
  );
  p.closePath();
  ctx.fillStyle = linear(ctx, { x, y: y - 6 }, { x, y: end + bead }, [
    [0, tone(m.ink, 0.3)],
    [0.6, tone(m.ink, 0.42)],
    [1, tone(m.ink, 0.7)],
  ]);
  ctx.fill(p);
  inside(ctx, p, () => {
    line(
      ctx,
      through([
        { x: x + bead * 0.9, y: end - bead * 0.6 },
        { x: x + bead * 0.55, y: end + bead * 0.6 },
      ]),
      alpha(m.warm, 0.9),
      1.6,
    );
    line(
      ctx,
      through([
        { x: x - bead * 0.45, y: end - bead * 0.3 },
        { x: x - bead * 0.42, y: end },
      ]),
      alpha(m.gloss, 0.95),
      bead * 0.42,
    );
  });
}
