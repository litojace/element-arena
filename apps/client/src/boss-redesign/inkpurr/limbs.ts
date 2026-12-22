// Inkpurr's arms and tail: the curves they follow in the body's own space,
// and the pouring tube that is painted along them.
import type { InkPaw, InkSide } from "./skeleton";
import { alpha, lerp, tone } from "../kit/color";
import {
  dot,
  inside,
  line,
  linear,
  ribbon,
  through,
  wash,
  type Ctx,
  type Node,
} from "../kit/brush";
import { vec, type Pt, type Vec, type View } from "../kit/view";
import { boundsOf, current, drip, lightEdges, pour } from "./liquid";
import { paintMoon } from "./moon";
import type { Materials } from "./palette";

/** A curve from its root (the origin) by three more points. */
export type Curve = [Vec, Vec, Vec, Vec];
export const along = (c: Curve, t: number): Vec => {
  const u = 1 - t,
    k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  const sum = (axis: keyof Vec) =>
    c.reduce((total, p, i) => total + p[axis] * k[i], 0);
  return vec(sum("x"), sum("y"), sum("z"));
};
const O = vec(0, 0, 0);
/** Each paw pose, for the left arm (x is outward); two drawings that flutter. */
export const ARMS: Record<InkPaw, Curve[]> = {
  // Held up before the chest like a cat about to bat at something.
  rest: [
    [O, vec(18, -10, 14), vec(32, -4, 28), vec(27, 16, 34)],
    [O, vec(18, -11, 14), vec(34, -7, 27), vec(30, 12, 33)],
  ],
  up: [
    [O, vec(24, 4, 2), vec(40, 30, -4), vec(35, 62, -10)],
    [O, vec(25, 2, 2), vec(43, 27, -4), vec(40, 58, -11)],
  ],
  sweep: [
    [O, vec(20, 0, 24), vec(28, 4, 54), vec(28, 8, 88)],
    [O, vec(21, -2, 25), vec(30, 8, 54), vec(27, 5, 90)],
  ],
  point: [
    [O, vec(16, 2, 18), vec(34, 8, 42), vec(52, 14, 64)],
    [O, vec(17, 0, 20), vec(36, 6, 42), vec(54, 12, 62)],
  ],
  wrap: [
    [O, vec(14, -8, 24), vec(4, -14, 48), vec(-22, -10, 54)],
    [O, vec(14, -7, 25), vec(6, -13, 48), vec(-20, -9, 55)],
  ],
  slump: [[O, vec(18, -8, 6), vec(32, -20, 10), vec(42, -26, 12)]],
};
export const armCurve = (pose: InkPaw, side: InkSide, state: number): Curve =>
  ARMS[pose][Math.min(state, ARMS[pose].length - 1)].map((p) =>
    vec(side === "L" ? p.x : -p.x, p.y, p.z),
  ) as Curve;

function tube(c: Curve, view: View, width: (t: number) => number): Node[] {
  return Array.from({ length: 27 }, (_, i) => {
    const t = i / 26,
      p = view.at(along(c, t));
    return { x: p.x, y: p.y, w: width(t) };
  });
}

/** A paw's radius. */
export const PAW = 17.5;
export function paintArm(ctx: Ctx, view: View, c: Curve, m: Materials) {
  const nodes = tube(c, view, (t) => lerp(17, 13.5, t)),
    end = nodes[nodes.length - 1],
    before = nodes[nodes.length - 6],
    r = PAW,
    turn = Math.atan2(end.y - before.y, end.x - before.x);
  const arm = ribbon(nodes),
    paw = new Path2D();
  paw.ellipse(end.x, end.y, r * 1.06, r * 0.92, turn, 0, Math.PI * 2);
  drip(ctx, { x: end.x + 4, y: end.y + r * 0.7 }, 12, 3.4, m);
  const b = boundsOf([
    ...nodes,
    { x: end.x - r, y: end.y - r },
    { x: end.x + r, y: end.y + r },
  ]);
  pour(ctx, arm, b, m);
  lightEdges(ctx, arm, b, m, 1.8);
  pour(ctx, paw, b, m);
  // The paw is one with the arm: its near half has no edge.
  inside(ctx, paw, () => {
    wash(
      ctx,
      end.x - 2,
      end.y - 5,
      r * 1.1,
      r * 0.9,
      tone(m.ink, 0.86, 0.8),
      tone(m.ink, 0.86, 0),
    );
    wash(
      ctx,
      end.x + 2,
      end.y + r * 0.7,
      r,
      r * 0.5,
      alpha(m.deepGlow, 0.5),
      alpha(m.deepGlow, 0),
    );
  });
  ctx.lineCap = "round";
  for (const [from, to, color] of [
    [-1.9, -0.3, m.cool],
    [-0.2, 1.9, m.warm],
  ] as const) {
    ctx.beginPath();
    ctx.ellipse(end.x, end.y, r * 0.97, r * 0.83, turn, from, to);
    ctx.strokeStyle = alpha(color, 0.9);
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Two short lines part the toes.
  for (const off of [-0.44, 0.44]) {
    const a = turn + off,
      p = (k: number): Pt => ({
        x: end.x + Math.cos(a) * r * k,
        y: end.y + Math.sin(a) * r * k,
      });
    line(ctx, through([p(0.56), p(0.76), p(0.98)]), alpha(m.dark, 0.7), 1.9);
  }
  dot(
    ctx,
    end.x - r * 0.36,
    end.y - r * 0.46,
    5,
    2.7,
    alpha(m.gloss, 0.95),
    -0.5,
  );
}

export interface TailShape {
  /** Its root on the body, and its curve from there. */
  root: Vec;
  curve: Curve;
  /** Half its thickness at the root and at the tip. */
  thick: [number, number];
  moon: number;
}
export function paintTail(ctx: Ctx, view: View, t: TailShape, m: Materials) {
  const nodes = tube(t.curve, view, (s) =>
      lerp(t.thick[0], t.thick[1], Math.pow(s, 0.75)),
    ),
    shape = ribbon(nodes),
    b = boundsOf(nodes),
    end = nodes[nodes.length - 1];
  const under = nodes[9];
  drip(ctx, { x: under.x, y: under.y + under.w * 0.7 }, 17, 3.8, m);
  pour(ctx, shape, b, m);
  inside(ctx, shape, () => {
    const lane = (off: number, from: number, to: number) =>
      nodes.slice(from, to).map((n, i, list) => {
        const q = list[Math.min(list.length - 1, i + 1)],
          p = list[Math.max(0, i - 1)],
          l = Math.hypot(q.x - p.x, q.y - p.y) || 1;
        return {
          x: n.x - ((q.y - p.y) / l) * n.w * off,
          y: n.y + ((q.x - p.x) / l) * n.w * off,
        };
      });
    current(ctx, lane(0.42, 2, 25), t.thick[0] * 0.3, m);
    current(ctx, lane(-0.36, 4, 27), t.thick[0] * 0.2, m, 0.85);
    current(ctx, lane(0.02, 9, 22), t.thick[0] * 0.12, m, 0.7);
  });
  lightEdges(ctx, shape, b, m, 2);
  ctx.save();
  ctx.translate(end.x, end.y);
  ctx.scale(t.moon, t.moon);
  paintMoon(ctx, m);
  ctx.restore();
}
/** A lock of loose ink, thinning to its tip. */
export function paintWisp(
  ctx: Ctx,
  view: View,
  root: Vec,
  c: Curve,
  width: number,
  m: Materials,
) {
  const at = view.at(root),
    nodes = tube(c, view, (t) => Math.max(0.6, width * (1 - t) ** 0.8)).map(
      (n) => ({ x: n.x + at.x, y: n.y + at.y, w: n.w }),
    ),
    shape = ribbon(nodes),
    b = boundsOf(nodes);
  pour(ctx, shape, b, m);
  lightEdges(ctx, shape, b, m, 1.6);
}
/** An ear, a tall soft triangle; (0, 0) is the middle of its root. */
export function paintEar(
  ctx: Ctx,
  tip: Pt,
  half: number,
  inner: number,
  m: Materials,
) {
  const lean = tip.x * 0.42;
  const shape = new Path2D();
  shape.moveTo(-half, 12);
  shape.bezierCurveTo(
    -half * 1.02,
    tip.y * 0.3,
    tip.x - half * 0.36,
    tip.y * 0.86,
    tip.x,
    tip.y,
  );
  shape.bezierCurveTo(
    tip.x + half * 0.42,
    tip.y * 0.8,
    half * 1.04,
    tip.y * 0.28,
    half,
    12,
  );
  shape.closePath();
  const b = { x0: -half, y0: tip.y, x1: half, y1: 12 };
  pour(ctx, shape, b, m);
  if (inner > 0.05) {
    const k = 0.62;
    const lining = new Path2D();
    const x = (u: number) => u * half * k * inner + lean * 0.3;
    lining.moveTo(x(-1), 14);
    lining.bezierCurveTo(
      x(-1.05),
      tip.y * 0.24,
      tip.x * 0.9 - 4,
      tip.y * 0.64,
      tip.x * 0.9,
      tip.y * 0.8,
    );
    lining.bezierCurveTo(
      tip.x * 0.9 + 4,
      tip.y * 0.6,
      x(1.05),
      tip.y * 0.24,
      x(1),
      14,
    );
    lining.closePath();
    ctx.fillStyle = linear(ctx, { x: 0, y: tip.y * 0.8 }, { x: 0, y: 8 }, [
      [0, tone(m.ear, 0.9)],
      [0.5, tone(m.ear, 0.6)],
      [1, tone(m.ear, 0.1)],
    ]);
    ctx.fill(lining);
    inside(ctx, lining, () => {
      for (const u of [-0.5, 0.05, 0.55])
        line(
          ctx,
          through([
            { x: x(u), y: 6 },
            { x: x(u * 0.8), y: tip.y * 0.26 },
            { x: lerp(x(u * 0.4), tip.x, 0.6), y: tip.y * 0.6 },
          ]),
          tone(m.ear, 1, 0.5),
          1.6,
        );
    });
  }
  lightEdges(ctx, shape, b, m, 1.7);
}
