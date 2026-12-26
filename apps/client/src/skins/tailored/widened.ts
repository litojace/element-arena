import type { Pt } from "../../champion-redesign/kit";

/**
 * Art drawn round x = 0 made wider, narrower or (below 0) mirrored by its own
 * numbers (absolute M, L, Q, C and Z only), so the light on it stays where it is.
 */
export const widened = (d: string, by: number) => {
  // H, V and A do not write their numbers as x and y: those would come out bent.
  const other = d.match(/[a-zABD-KN-PR-Y]/);
  if (other)
    throw new Error(`widened: cannot scale "${other[0]}" in the path "${d}"`);
  return d.replace(
    /(-?[\d.]+) (-?[\d.]+)/g,
    (_, x: string, y: string) => `${+(+x * by).toFixed(1)} ${y}`,
  );
};
/** The same for a run of points. */
export const widenedRun = (points: readonly Pt[], by: number) =>
  points.map(([x, y]): Pt => [x * by, y]);
