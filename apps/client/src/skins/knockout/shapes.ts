/* Shapes the finishes share, in plain Graphics calls. */
import type { G, Pt } from "./finish";

/** A ball of a cloud: x, y, radius. */
export type Ball = readonly [number, number, number];

/** One soft shape made of balls, with one ink edge round them all. */
export function cloud(
  g: G,
  balls: readonly Ball[],
  colors: { ink: number; shade: number; light: number },
  a = 1,
  edge = 2,
) {
  g.fillStyle(colors.ink, a);
  for (const [x, y, r] of balls) g.fillCircle(x, y, r + edge);
  g.fillStyle(colors.shade, a);
  for (const [x, y, r] of balls) g.fillCircle(x, y, r);
  g.fillStyle(colors.light, a);
  for (const [x, y, r] of balls)
    g.fillCircle(x - r * 0.12, y - r * 0.2, r * 0.8);
}

/** Points along a smooth curve through `through`. */
export function smoothLine(through: readonly Pt[], steps = 8): Pt[] {
  const out: Pt[] = [];
  const at = (i: number) =>
    through[Math.max(0, Math.min(through.length - 1, i))];
  for (let i = 0; i < through.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const along = (k: "x" | "y") =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
      out.push({ x: along("x"), y: along("y") });
    }
  }
  out.push(at(through.length - 1));
  return out;
}

/** Part of an ellipse as points, `from` to `to` (radians). */
export function arcOf(
  x: number,
  y: number,
  rx: number,
  ry: number,
  from: number,
  to: number,
  steps = 14,
): Pt[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const w = from + ((to - from) * i) / steps;
    return { x: x + Math.cos(w) * rx, y: y + Math.sin(w) * ry };
  });
}

/** A star of `points` arms. */
export function star(
  x: number,
  y: number,
  r: number,
  inner = 0.45,
  points = 5,
  turn = -Math.PI / 2,
): Pt[] {
  return Array.from({ length: points * 2 }, (_, i) => {
    const w = turn + (i * Math.PI) / points,
      k = i % 2 ? r * inner : r;
    return { x: x + Math.cos(w) * k, y: y + Math.sin(w) * k };
  });
}
