// Painting tools shared by every boss: soft washes inside a shape, tapered
// strokes and locks along a curve, and lines of one weight.
import { canvas2d } from "../../app/canvas2d";
import type { Pt } from "./view";

export type Ctx = CanvasRenderingContext2D;
export type Stops = [at: number, color: string][];
const TAU = Math.PI * 2;

export function linear(
  ctx: Ctx,
  from: Pt,
  to: Pt,
  stops: Stops,
): CanvasGradient {
  const g = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}
export function radial(
  ctx: Ctx,
  center: Pt,
  radius: number,
  stops: Stops,
  focus: Pt = center,
): CanvasGradient {
  const g = ctx.createRadialGradient(
    focus.x,
    focus.y,
    0,
    center.x,
    center.y,
    radius,
  );
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

/** Paint only inside a shape. */
export function inside(ctx: Ctx, shape: Path2D, paint: () => void) {
  ctx.save();
  ctx.clip(shape);
  paint();
  ctx.restore();
}
/** A soft round wash of color, squashed to rx by ry. */
export function wash(
  ctx: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string,
  clear: string,
  turn = 0,
  /** How far out it is still whole. */
  core = 0.45,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.scale(rx, ry);
  ctx.fillStyle = radial(ctx, { x: 0, y: 0 }, 1, [
    [0, color],
    [core, color],
    [1, clear],
  ]);
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** A point of a curve and its half-width there. */
export interface Node extends Pt {
  w: number;
}
/** The two edges of a ribbon along a curve with a width at every node. */
export function edgesOf(nodes: Node[]): [Pt[], Pt[]] {
  const left: Pt[] = [],
    right: Pt[] = [];
  nodes.forEach((n, i) => {
    const a = nodes[Math.max(0, i - 1)],
      b = nodes[Math.min(nodes.length - 1, i + 1)],
      l = Math.hypot(b.x - a.x, b.y - a.y) || 1,
      nx = -(b.y - a.y) / l,
      ny = (b.x - a.x) / l;
    left.push({ x: n.x + nx * n.w, y: n.y + ny * n.w });
    right.push({ x: n.x - nx * n.w, y: n.y - ny * n.w });
  });
  return [left, right];
}
function closed(points: Pt[]): Path2D {
  const p = new Path2D();
  points.forEach((q, i) => (i ? p.lineTo(q.x, q.y) : p.moveTo(q.x, q.y)));
  p.closePath();
  return p;
}
/** A closed shape round a curve with a width at every node. */
export function ribbon(nodes: Node[]): Path2D {
  const [left, right] = edgesOf(nodes);
  return closed([...left, ...right.reverse()]);
}
/**
 * An edge without what lies inside its own ribbon: where one bends tighter
 * than it is wide, its inner edge dips in and shows as a hook in the bend.
 */
export const outerEdge = (edge: Pt[], nodes: Node[]): Pt[] =>
  edge.filter((p) =>
    nodes.every((n) => Math.hypot(p.x - n.x, p.y - n.y) > n.w * 0.95),
  );
/** The same shape for a thick one that bends hard. */
export function bentRibbon(nodes: Node[]): Path2D {
  const [left, right] = edgesOf(nodes).map((edge) => outerEdge(edge, nodes));
  return closed([...left, ...right.reverse()]);
}
/** A smooth open line through points. */
export function through(points: Pt[]): Path2D {
  const p = new Path2D();
  p.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length - 1; i++)
    p.quadraticCurveTo(
      points[i].x,
      points[i].y,
      (points[i].x + points[i + 1].x) / 2,
      (points[i].y + points[i + 1].y) / 2,
    );
  const last = points[points.length - 1];
  p.lineTo(last.x, last.y);
  return p;
}
/** A smooth closed outline through points. */
export function blob(points: Pt[]): Path2D {
  const p = new Path2D(),
    n = points.length,
    mid = (a: Pt, b: Pt) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }),
    start = mid(points[n - 1], points[0]);
  p.moveTo(start.x, start.y);
  points.forEach((q, i) => {
    const m = mid(q, points[(i + 1) % n]);
    p.quadraticCurveTo(q.x, q.y, m.x, m.y);
  });
  p.closePath();
  return p;
}
export function line(ctx: Ctx, shape: Path2D, color: string, width: number) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke(shape);
}
export function dot(
  ctx: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string | CanvasGradient,
  turn = 0,
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, turn, 0, TAU);
  ctx.fill();
}
/** Paint something as one layer, laid down this strong, as an image is. */
export function layer(ctx: Ctx, strong: number, paint: (ctx: Ctx) => void) {
  const art = document.createElement("canvas");
  art.width = ctx.canvas.width;
  art.height = ctx.canvas.height;
  const own = canvas2d(art, "a layer of a boss's piece");
  own.setTransform(ctx.getTransform());
  paint(own);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = strong;
  ctx.drawImage(art, 0, 0);
  ctx.restore();
}
