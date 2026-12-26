/**
 * Where in its time an eased animation reaches a point of its progress.
 * An `easing` given to the whole animation (WAAPI's option, CSS's
 * `animation-timing-function`) warps time across every keyframe, so a
 * keyframe at offset 0.6 is reached well before 60% of the duration on an
 * ease-out curve. A sound meant to land on that keyframe needs the real
 * time (star-reveal.ts: a star's ting on its pop's peak).
 */

/** A CSS cubic-bezier's control points: x1, y1, x2, y2. */
export type Bezier = readonly [number, number, number, number];

/** The curve as CSS writes it. */
export const cssBezier = (b: Bezier) => `cubic-bezier(${b.join(", ")})`;

const along = (t: number, a: number, b: number) =>
  3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;

/**
 * The share of the duration (0–1) at which an animation eased by `curve`
 * reaches `progress` (0–1). For curves whose y1 and y2 are within 0–1, so
 * that progress only rises.
 */
export function timeAtProgress(curve: Bezier, progress: number): number {
  const [x1, y1, x2, y2] = curve;
  if ([y1, y2].some((y) => y < 0 || y > 1) || progress < 0 || progress > 1)
    throw new Error(
      `timeAtProgress: needs y1, y2 and progress within 0–1, got ${cssBezier(curve)} at ${progress}`,
    );
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (along(mid, y1, y2) < progress) lo = mid;
    else hi = mid;
  }
  return along((lo + hi) / 2, x1, x2);
}
