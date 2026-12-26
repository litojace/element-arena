import type { Pt } from "../../champion-redesign/kit";

/**
 * Art drawn round x = 0 made wider, narrower or (below 0) mirrored by its own
 * numbers (absolute M, L, Q, C and Z only), so the light on it stays where it is.
 */
export const widened = (d: string, by: number) =>
  d.replace(
    /(-?[\d.]+) (-?[\d.]+)/g,
    (_, x: string, y: string) => `${+(+x * by).toFixed(1)} ${y}`,
  );
/** The same for a run of points. */
export const widenedRun = (points: readonly Pt[], by: number) =>
  points.map(([x, y]): Pt => [x * by, y]);
