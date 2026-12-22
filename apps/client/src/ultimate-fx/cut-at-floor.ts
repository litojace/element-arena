import type { G } from "../fx-kits";
import type { Pt } from "./solids";

/** What a figure is drawn with: a graphics layer, or one cut at the floor. */
export interface Pen {
  fillStyle(color: number, alpha?: number): Pen;
  lineStyle(width: number, color: number, alpha?: number): Pen;
  fillPoints(points: Pt[], closeShape?: boolean): Pen;
  strokePoints(points: Pt[], closeShape?: boolean, closePath?: boolean): Pen;
  lineBetween(x0: number, y0: number, x1: number, y1: number): Pen;
}

const crossing = (a: Pt, b: Pt, floor: number): Pt => ({
  x: a.x + ((b.x - a.x) * (floor - a.y)) / (b.y - a.y),
  y: floor,
});

/** The part of a filled outline above `floor`. */
export function shapeAbove(points: Pt[], floor: number): Pt[] {
  return points.flatMap((p, i) => {
    const q = points[(i + 1) % points.length],
      kept = p.y <= floor ? [p] : [];
    return p.y <= floor === q.y <= floor
      ? kept
      : [...kept, crossing(p, q, floor)];
  });
}

/** The parts of a line above `floor`, each on its own. */
export function linesAbove(points: Pt[], floor: number): Pt[][] {
  const runs: Pt[][] = [];
  let run: Pt[] = [];
  points.forEach((p, i) => {
    const before = points[i - 1];
    if (before && before.y <= floor !== p.y <= floor)
      run.push(crossing(before, p, floor));
    if (p.y <= floor) run.push(p);
    else if (run.length) {
      runs.push(run);
      run = [];
    }
  });
  if (run.length) runs.push(run);
  return runs.filter((r) => r.length > 1);
}

/** `g`, but what is drawn with it below `floor` is gone into the ground. */
export function cutAtFloor(g: G, floor: number): Pen {
  const pen: Pen = {
    fillStyle(color, alpha) {
      g.fillStyle(color, alpha);
      return pen;
    },
    lineStyle(width, color, alpha) {
      g.lineStyle(width, color, alpha);
      return pen;
    },
    fillPoints(points) {
      const above = shapeAbove(points, floor);
      if (above.length > 2) g.fillPoints(above, true);
      return pen;
    },
    strokePoints(points, closeShape, closePath) {
      const whole = points.every((p) => p.y <= floor);
      if (whole) g.strokePoints(points, closeShape, closePath);
      else
        for (const run of linesAbove(
          closeShape ? [...points, points[0]] : points,
          floor,
        ))
          g.strokePoints(run, false);
      return pen;
    },
    lineBetween(x0, y0, x1, y1) {
      return pen.strokePoints([
        { x: x0, y: y0 },
        { x: x1, y: y1 },
      ]);
    },
  };
  return pen;
}
