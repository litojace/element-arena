/* A drawing moved as one piece: grown, squashed, turned, shifted or faded
 * about a point, without the drawing knowing. */
import { TAU, type G, type Pt } from "./finish";

export interface Pose {
  /** What it grows, squashes and turns about. */
  about: Pt;
  dx?: number;
  dy?: number;
  sx?: number;
  sy?: number;
  /** Radians, clockwise. */
  turn?: number;
  /** How solid it is, 0..1. */
  a?: number;
}

/** `g`, drawing everything posed: the calls shapes.ts and the finishes make. */
export function posed(g: G, pose: Pose): G {
  const { about, dx = 0, dy = 0, sx = 1, sy = 1, turn = 0, a = 1 } = pose;
  const c = Math.cos(turn),
    s = Math.sin(turn),
    thick = Math.sqrt(Math.abs(sx * sy)),
    even = turn === 0;
  const at = (x: number, y: number): Pt => {
    const u = (x - about.x) * sx,
      v = (y - about.y) * sy;
    return {
      x: about.x + dx + u * c - v * s,
      y: about.y + dy + u * s + v * c,
    };
  };
  const all = (pts: readonly Pt[]) => pts.map((p) => at(p.x, p.y));
  /** An ellipse that has turned: as points. */
  const ring = (x: number, y: number, w: number, h: number) =>
    Array.from({ length: 24 }, (_, i) =>
      at(
        x + (Math.cos((i / 24) * TAU) * w) / 2,
        y + (Math.sin((i / 24) * TAU) * h) / 2,
      ),
    );
  const pen = {
    fillStyle(color: number, alpha = 1) {
      g.fillStyle(color, alpha * a);
      return pen;
    },
    lineStyle(width: number, color: number, alpha = 1) {
      g.lineStyle(width * thick, color, alpha * a);
      return pen;
    },
    fillEllipse(x: number, y: number, w: number, h: number) {
      const p = at(x, y);
      if (even) g.fillEllipse(p.x, p.y, w * sx, h * sy);
      else g.fillPoints(ring(x, y, w, h), true);
      return pen;
    },
    fillCircle(x: number, y: number, r: number) {
      return pen.fillEllipse(x, y, r * 2, r * 2);
    },
    strokeCircle(x: number, y: number, r: number) {
      g.strokePoints(ring(x, y, r * 2, r * 2), true, true);
      return pen;
    },
    fillPoints(pts: readonly Pt[], close?: boolean) {
      g.fillPoints(all(pts), close);
      return pen;
    },
    strokePoints(pts: readonly Pt[], close?: boolean, end?: boolean) {
      g.strokePoints(all(pts), close, end);
      return pen;
    },
    lineBetween(x0: number, y0: number, x1: number, y1: number) {
      const p = at(x0, y0),
        q = at(x1, y1);
      g.lineBetween(p.x, p.y, q.x, q.y);
      return pen;
    },
    fillRect(x: number, y: number, w: number, h: number) {
      return pen.fillPoints(
        [
          { x, y },
          { x: x + w, y },
          { x: x + w, y: y + h },
          { x, y: y + h },
        ],
        true,
      );
    },
  };
  return pen as unknown as G;
}
