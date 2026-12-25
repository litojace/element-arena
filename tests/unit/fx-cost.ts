import { TRIANGLES } from "../../apps/client/src/skins/auras/aura-kit";
import { arcSegments } from "../../apps/client/src/graphics-list/arc-segments";
import {
  canvasGraphics,
  type CanvasGraphics,
} from "../../apps/client/src/skins/fx-canvas";
import { convexPoints } from "./convex-points";

/** What a drawing asks of a match's renderer (graphics-render.ts). */
export interface DrawCost {
  /** Triangles sent to the GPU. */
  triangles: number;
  /** Units round every triangle: the GPU pays along its edges too. */
  edges: number;
  /** Units² painted, a place painted twice counted twice. */
  area: number;
  /** Corners of the filled shapes that aren't convex: each such shape is cut
   *  up by a slow general routine every frame. */
  cut: number;
}
type Corner = { x: number; y: number };
/** Screen pixels per aura unit in a match on a large phone, about: how round
 *  a circle is drawn. */
const PIXELS = 2;

/** A Graphics that adds up what is drawn on it. */
export function costMeter() {
  const cost: DrawCost = { triangles: 0, edges: 0, area: 0, cut: 0 };
  const triangle = (p: Corner, q: Corner, r: Corner) => {
    cost.triangles++;
    cost.area +=
      Math.abs((q.x - p.x) * (r.y - p.y) - (r.x - p.x) * (q.y - p.y)) / 2;
    for (const [a, b] of [
      [p, q],
      [q, r],
      [r, p],
    ])
      cost.edges += Math.hypot(b.x - a.x, b.y - a.y);
  };
  let paths: Corner[][] = [];
  const add = (x: number, y: number, fresh = false) => {
    if (fresh || !paths.length) paths.push([]);
    paths[paths.length - 1].push({ x, y });
  };
  const round = (
    x: number,
    y: number,
    r: number,
    from: number,
    to: number,
    whole: number,
  ) => {
    const n = Math.max(1, Math.ceil((whole * Math.abs(to - from)) / 6.283));
    for (let i = 0; i <= n; i++) {
      const a = from + ((to - from) * i) / n;
      add(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
  };
  const ctx = {
    lineWidth: 1,
    beginPath: () => (paths = []),
    moveTo: (x: number, y: number) => add(x, y, true),
    lineTo: (x: number, y: number) => add(x, y),
    closePath: () => {
      const last = paths[paths.length - 1];
      if (last?.length) last.push(last[0]);
    },
    arc: (x: number, y: number, r: number, from: number, to: number) =>
      round(x, y, r, from, to, arcSegments(r * PIXELS)),
    fill: () => {
      for (const p of paths) {
        if (p.length < 3) continue;
        for (let i = 2; i < p.length; i++) triangle(p[0], p[i - 1], p[i]);
        if (!convexPoints(p)) cost.cut += p.length;
      }
    },
    stroke: () => {
      for (const p of paths)
        for (let i = 1; i < p.length; i++) {
          // A line and the join after it.
          const long = Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
          cost.triangles += 4;
          cost.edges += long * 4;
          cost.area += long * ctx.lineWidth;
        }
    },
    fillRect: (_x: number, _y: number, w: number, h: number) => {
      cost.triangles += 2;
      cost.edges += 3.4 * (w + h);
      cost.area += w * h;
    },
  };
  const g = canvasGraphics(ctx as never) as Partial<CanvasGraphics>;
  Object.assign(g, TRIANGLES);
  // And its triangles go straight to the GPU, whatever their shape.
  g.fillTriangle = (x0, y0, x1, y1, x2, y2) => {
    triangle({ x: x0, y: y0 }, { x: x1, y: y1 }, { x: x2, y: y2 });
    return g as CanvasGraphics;
  };
  // As many corners as asked for, Phaser's own number if not.
  g.fillEllipse = (x, y, w, h, n = 32) => {
    const at = (i: number) => ({
      x: x + (Math.cos((i / n) * Math.PI * 2) * w) / 2,
      y: y + (Math.sin((i / n) * Math.PI * 2) * h) / 2,
    });
    for (let i = 2; i < n; i++) triangle(at(0), at(i - 1), at(i));
    return g as CanvasGraphics;
  };
  g.strokeEllipse = (x, y, w, h, n = 32) =>
    g.strokePoints!(
      Array.from({ length: n }, (_, i) => ({
        x: x + (Math.cos((i / n) * Math.PI * 2) * w) / 2,
        y: y + (Math.sin((i / n) * Math.PI * 2) * h) / 2,
      })) as never,
      true,
    ) as CanvasGraphics;
  g.fillGradientStyle = () => g as CanvasGraphics;
  return { g: g as CanvasGraphics, cost };
}
