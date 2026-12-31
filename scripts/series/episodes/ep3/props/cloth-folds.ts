/** Folds in soft cloth, as every coat and towel of this film has them. */
import { smooth } from "../../../../../apps/client/src/champion-redesign/kit";
import type { Cloth } from "../../../props/sleeve";

export type At = readonly [number, number];
/** How wide a fold is where it is deepest: its shade, its line, and the light
 *  on its upper side. */
const FOLD = { soft: 6.5, line: 2, lit: 1.3 } as const;

/** A calm line through all of them. */
export const line = (points: readonly At[]) =>
  smooth(
    points.map(([x, y]) => [x, y]),
    false,
  );
/** Its shape: it comes in fast and runs out slowly, to nothing at both ends. */
function tapered(points: readonly At[], wide: number) {
  const STEPS = 14,
    sides: [At[], At[]] = [[], []];
  const at = (k: number): At => {
    // (Three points: one bend.)
    const [a, by, b] = points,
      m = 1 - k,
      mid = (i: 0 | 1) => 2 * by[i] - (a[i] + b[i]) / 2,
      on = (i: 0 | 1) => m * m * a[i] + 2 * m * k * mid(i) + k * k * b[i];
    return [on(0), on(1)];
  };
  for (let i = 0; i <= STEPS; i++) {
    const k = i / STEPS,
      [x, y] = at(k),
      [nx, ny] = at(Math.min(1, k + 0.01)),
      [px, py] = at(Math.max(0, k - 0.01)),
      long = Math.hypot(nx - px, ny - py) || 1,
      half = (wide / 2) * Math.sin(Math.PI * k ** 0.6);
    sides[0].push([
      x - ((ny - py) / long) * half,
      y + ((nx - px) / long) * half,
    ]);
    sides[1].push([
      x + ((ny - py) / long) * half,
      y - ((nx - px) / long) * half,
    ]);
  }
  const path = new Path2D();
  for (const [x, y] of [...sides[0], ...sides[1].reverse()]) path.lineTo(x, y);
  path.closePath();
  return path;
}

/** One fold through three points, its light on the upper side. `size`: units
 *  of a champion's drawing in one of the pen's. */
export function drawFold(
  c: CanvasRenderingContext2D,
  fold: readonly At[],
  { light, deep }: Pick<Cloth, "light" | "deep">,
  size = 1,
): void {
  const lit = fold.map(([x, y]): At => [x - 1.1 * size, y - size]);
  c.save();
  const strong = c.globalAlpha;
  for (const [path, color, much] of [
    [tapered(fold, FOLD.soft * size), deep, 0.35],
    [tapered(fold, FOLD.line * size), deep, 0.95],
    [tapered(lit, FOLD.lit * size), light, 0.45],
  ] as const) {
    c.globalAlpha = strong * much;
    c.fillStyle = color;
    c.fill(path);
  }
  c.restore();
}
