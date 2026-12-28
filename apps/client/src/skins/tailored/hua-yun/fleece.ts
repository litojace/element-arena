import { dot, type Pt } from "../../../champion-redesign/kit";
import { sampled } from "../folds";

/**
 * A strip of fleece along an edge: tufts side by side, one outline round them
 * all, lit from above. It is drawn past the cloth it edges, never inside it.
 */
/** No two tufts beside each other are alike, or they read as beads. */
const SIZES = [0.92, 0.74, 1, 0.82, 0.7, 0.96, 0.78];
export const fleece = (
  run: readonly Pt[],
  { r, count, ink }: { r: number; count: number; ink: string },
) => {
  const tufts = sampled(run, count).map(
    ([x, y], i) =>
      [+x.toFixed(1), +y.toFixed(1), r * SIZES[i % SIZES.length]] as const,
  );
  const all = (grow: number, color: string, dy = 0) =>
    tufts
      .map(([x, y, size]) => dot(x, y + dy, size + grow, size + grow, color))
      .join("");
  return all(1.05, ink) + all(-0.1, "#dccbb8") + all(-0.7, "#fffaf0", -0.7);
};
