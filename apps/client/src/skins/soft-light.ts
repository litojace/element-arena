import { lerpColor, mix } from "./fx-timing";
import { drawsTriangles } from "./auras/aura-kit";
import type { G, Pt } from "./signature/shapes";

/**
 * Tones that run into each other without a step: a sky, and a lamp's beam.
 * A match shades every triangle from corner to corner; a thumbnail's 2D
 * canvas has no such call (fx-canvas.ts), so there thin shapes stand in for
 * it: hence `drawsTriangles` before every gradient.
 */

/** One level line of a sky: how far to each side it goes, and its tone. */
export interface Level {
  y: number;
  left: number;
  right: number;
  tone: number;
}
/** How many flat strips stand in for the blend between two level lines. */
const STRIPS = 2;

/** Fills from the first level line down to the last, each into the next. */
export function gradeDown(g: G, levels: readonly Level[], alpha: number) {
  const smooth = drawsTriangles(g);
  for (let i = 1; i < levels.length; i++) {
    const a = levels[i - 1],
      b = levels[i];
    if (smooth) {
      g.fillGradientStyle(a.tone, a.tone, b.tone, b.tone, alpha);
      g.fillTriangle(a.left, a.y, a.right, a.y, b.right, b.y);
      g.fillGradientStyle(b.tone, b.tone, a.tone, a.tone, alpha);
      g.fillTriangle(b.left, b.y, b.right, b.y, a.left, a.y);
      continue;
    }
    for (let n = 0; n < STRIPS; n++) {
      const [k0, k1] = [n / STRIPS, (n + 1) / STRIPS],
        y = mix(a.y, b.y, k1);
      g.fillStyle(lerpColor(a.tone, b.tone, (k0 + k1) / 2), alpha).fillPoints(
        [
          { x: mix(a.left, b.left, k0), y: mix(a.y, b.y, k0) },
          { x: mix(a.right, b.right, k0), y: mix(a.y, b.y, k0) },
          { x: mix(a.right, b.right, k1), y },
          { x: mix(a.left, b.left, k1), y },
        ],
        true,
      );
    }
  }
}

/** Where along a beam its strength is set, and how much of it is left. */
const ALONG = [0, 0.12, 0.3, 0.55, 0.8, 1].map((k) => ({
  k,
  left: 1 - k * k,
}));

/**
 * A beam from `lamp` to `far`: `from` wide each way at the lamp, `to` at its
 * end, strongest along its middle, gone at both edges and at the end.
 */
export function softBeam(
  g: G,
  [lamp, far]: readonly [Pt, Pt],
  [from, to]: readonly [number, number],
  tone: number,
  alpha: number,
) {
  const long = Math.hypot(far.x - lamp.x, far.y - lamp.y) || 1,
    nx = -(far.y - lamp.y) / long,
    ny = (far.x - lamp.x) / long,
    /** A place on it: `k` along, `side` -1 to 1 across. */
    on = (k: number, side: number): Pt => {
      const w = mix(from, to, k) * side;
      return {
        x: mix(lamp.x, far.x, k) + nx * w,
        y: mix(lamp.y, far.y, k) + ny * w,
      };
    };
  if (!drawsTriangles(g)) {
    // Laid over itself, each shorter and thinner.
    const N = 9;
    for (let i = 0; i < N; i++) {
      const k = 1 - i / N;
      g.fillStyle(tone, (alpha * 1.5) / N).fillPoints(
        [on(0, -k), on(k ** 1.3, -k), on(k ** 1.3, k), on(0, k)],
        true,
      );
    }
    return;
  }
  const tri = (a: Pt, b: Pt, c: Pt, [p, q, r]: [number, number, number]) =>
    g
      .fillGradientStyle(tone, tone, tone, tone, p, q, r, r)
      .fillTriangle(a.x, a.y, b.x, b.y, c.x, c.y);
  for (let i = 1; i < ALONG.length; i++)
    for (const side of [-1, 1]) {
      const [a, b] = [ALONG[i - 1], ALONG[i]],
        [near, next] = [on(a.k, 0), on(b.k, 0)],
        [out, on1] = [on(a.k, side), on(b.k, side)];
      tri(near, next, out, [alpha * a.left, alpha * b.left, 0]);
      tri(next, out, on1, [alpha * b.left, 0, 0]);
    }
}
