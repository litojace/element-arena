// A flat paper streamer along a curve: red, lit where it lies back to the
// light, gold along both hems.
import {
  edgesOf,
  inside,
  line,
  through,
  type Ctx,
  type Node,
} from "../kit/brush";
import { clamp, tone } from "../kit/color";
import { HEM, LINE, STREAMER } from "./palette";

const FINE = 12;
/** A smooth run through points (Catmull–Rom), `FINE` steps to a stretch. */
export function smoothRun(points: Node[]): Node[] {
  const nodes: Node[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const pick = (j: number) => points[clamp(j, 0, points.length - 1)],
      [a, b, c, d] = [pick(i - 1), pick(i), pick(i + 1), pick(i + 2)];
    for (let s = 0; s < FINE; s++) {
      const t = s / FINE,
        of = (key: "x" | "y" | "w") =>
          0.5 *
          (2 * b[key] +
            (c[key] - a[key]) * t +
            (2 * a[key] - 5 * b[key] + 4 * c[key] - d[key]) * t * t +
            (3 * b[key] - a[key] - 3 * c[key] + d[key]) * t ** 3);
      nodes.push({ x: of("x"), y: of("y"), w: of("w") });
    }
  }
  nodes.push(points[points.length - 1]);
  return nodes;
}
/** How it ends: cut straight, cut in a fork, or round for a joint. */
export type End = "cut" | "fork" | "round";
export interface StreamerLook {
  start?: "cut" | "round";
  end?: End;
  /** How far along the whole streamer this part starts, for its shading to go on. */
  from?: number;
}
const roundEnd = (shape: Path2D, at: Node, before: Node) => {
  const way = Math.atan2(at.y - before.y, at.x - before.x);
  shape.arc(at.x, at.y, at.w, way - Math.PI / 2, way + Math.PI / 2);
};
export function paintRun(
  ctx: Ctx,
  nodes: Node[],
  { start = "cut", end = "fork", from = 0 }: StreamerLook = {},
) {
  const [left, right] = edgesOf(nodes),
    shape = new Path2D(),
    last = nodes.length - 1;
  // Along one edge, round its end, back along the other, round its start.
  for (const p of left) shape.lineTo(p.x, p.y);
  if (end === "fork") shape.lineTo(nodes[last - 5].x, nodes[last - 5].y);
  for (const p of [...right].reverse()) shape.lineTo(p.x, p.y);
  shape.closePath();
  // Each on a path of its own: on one, a line would join the two ends.
  const capped = (at: Node, before: Node) => {
    const cap = new Path2D();
    roundEnd(cap, at, before);
    shape.addPath(cap);
  };
  if (end === "round") capped(nodes[last], nodes[last - 2]);
  if (start === "round") capped(nodes[0], nodes[2]);
  line(ctx, shape, LINE, 4.2);
  inside(ctx, shape, () => {
    // Lit where it lies back to the light, dark where it turns under.
    for (let i = 0; i < last; i++) {
      const a = nodes[i],
        b = nodes[i + 1],
        way = Math.atan2(b.y - a.y, b.x - a.x),
        color = tone(
          STREAMER,
          0.52 +
            0.3 * Math.cos(way * 2 - 0.5) +
            0.12 * Math.sin((i + from) * 0.35),
        );
      // Wider than the paper, so no gap opens round the outside of a bend.
      line(ctx, through([a, b]), color, a.w * 3);
    }
    for (const side of [left, right]) line(ctx, through(side), HEM, 3.4);
  });
}
export const paintStreamer = (ctx: Ctx, points: Node[], look?: StreamerLook) =>
  paintRun(ctx, smoothRun(points), look);
