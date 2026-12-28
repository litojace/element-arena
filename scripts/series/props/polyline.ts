/** Lines as many short steps: what an arm's edges and a torso's side are, so
 *  one can follow the other, meet it, and thin to nothing. */
import type { Point } from "../engine/arms";
import { mix } from "../engine/time";

export const add = (a: Point, b: Point, k = 1): Point => ({
  x: a.x + b.x * k,
  y: a.y + b.y * k,
});
export const toward = (a: Point, b: Point): Point => {
  const long = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  return { x: (b.x - a.x) / long, y: (b.y - a.y) / long };
};
export const dot = (a: Point, b: Point) => a.x * b.x + a.y * b.y;
export const part = (a: Point, b: Point, k: number): Point => ({
  x: mix(a.x, b.x, k),
  y: mix(a.y, b.y, k),
});
/** On the one curve with that control, `k` from 0 to 1. */
export const curveAt = (a: Point, by: Point, b: Point, k: number) =>
  part(part(a, by, k), part(by, b, k), k);

export function pathOf(line: readonly Point[], into = new Path2D()) {
  line.forEach(({ x, y }, i) => (i ? into.lineTo(x, y) : into.moveTo(x, y)));
  return into;
}
/** How far along it each of its points is. */
export function runOf(line: readonly Point[]) {
  const run = [0];
  for (let i = 1; i < line.length; i++)
    run.push(
      run[i - 1] +
        Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y),
    );
  return run;
}

/** Steps a curve between two lines is drawn in. */
const ROUND_STEPS = 14;
/** From the end of one line into the start of another, both going on the way
 *  they went until they turn. */
export function roundInto(
  from: { at: Point; way: Point },
  to: { at: Point; way: Point },
): Point[] {
  const cross = from.way.x * to.way.y - from.way.y * to.way.x,
    apart = add(to.at, from.at, -1),
    ahead = cross && (apart.x * to.way.y - apart.y * to.way.x) / cross,
    // (Two that run side by side have no corner between them.)
    corner =
      Math.abs(cross) > 0.02 && ahead > 0
        ? add(from.at, from.way, ahead)
        : part(from.at, to.at, 0.5);
  return Array.from({ length: ROUND_STEPS + 1 }, (_, i) =>
    curveAt(from.at, corner, to.at, i / ROUND_STEPS),
  );
}

/**
 * A line in that ink that comes from nothing: over its first `thins` it grows
 * both wider and darker, softly, up to its full width; then on to its end.
 */
export function drawFadingIn(
  c: CanvasRenderingContext2D,
  line: readonly Point[],
  thins: number,
  { ink, wide }: { ink: string; wide: number },
) {
  const run = runOf(line),
    grown = (at: number) => {
      const k = Math.min(1, at / (thins || 1e-6));
      return k * k * (3 - 2 * k);
    };
  const sides = [1, -1].map((side) =>
    line.map((at, i) => {
      const way = toward(
        line[Math.max(0, i - 1)],
        line[Math.min(line.length - 1, i + 1)],
      );
      return add(
        at,
        { x: -way.y, y: way.x },
        (side * wide * grown(run[i])) / 2,
      );
    }),
  );
  const shape = pathOf([...sides[0], ...sides[1].reverse()]);
  shape.closePath();
  const full = line[run.findIndex((it) => it >= thins)] ?? line.at(-1)!,
    [from] = line,
    shade = c.createLinearGradient(from.x, from.y, full.x, full.y);
  shade.addColorStop(0, `${ink}00`);
  shade.addColorStop(0.45, `${ink}b0`);
  shade.addColorStop(0.8, ink);
  c.fillStyle = thins ? shade : ink;
  c.fill(shape);
}
