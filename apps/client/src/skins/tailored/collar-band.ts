import { line, path, smooth, type Pt } from "../../champion-redesign/kit";
import { clothFill, type Fabric } from "./fabric";
import type { Kit } from "./types";

/**
 * The band that edges the neck of a crossed front, in one length from the nape
 * down to where the belt takes it: folded double, so it stands off the front
 * below it and throws a shade on it.
 */
export interface CollarBand {
  cloth: Fabric;
  /** The front it lies on. */
  on: Fabric;
  wide: number;
  /** Its outline, where it is the garment's own edge. */
  edge?: string;
  /** No shade beside it: there is no cloth there for one to fall on. */
  bare?: boolean;
  /** Worked on it, along lines `at` (-0.5 one edge, 0.5 the other). */
  worked?: (lineAt: (at: number) => string) => string;
}
/** The run moved `by` to its side. */
const beside = (run: readonly Pt[], by: number) =>
  run.map(([x, y], i): Pt => {
    const [ax, ay] = run[Math.max(0, i - 1)],
      [bx, by2] = run[Math.min(run.length - 1, i + 1)],
      long = Math.hypot(bx - ax, by2 - ay) || 1;
    return [
      +(x - ((by2 - ay) / long) * by).toFixed(1),
      +(y + ((bx - ax) / long) * by).toFixed(1),
    ];
  });
export const collarBand = (
  k: Kit,
  name: string,
  run: readonly Pt[],
  { cloth, on, wide, edge = on.deep, bare = false, worked }: CollarBand,
) => {
  const along = (by: number) => smooth(beside(run, by), false),
    back = smooth(beside(run, wide / 2).reverse(), false).replace("M", "L");
  return (
    (bare ? "" : line(along(wide / 2 + 0.8), on.deep, 2.6, 0.5)) +
    path(
      `${along(-wide / 2)}${back}Z`,
      clothFill(k, name, cloth, [84, 118, 116, 140]),
      ` stroke="${edge}" stroke-width="1.5"`,
    ) +
    (worked?.((at) => along(wide * at)) ?? "")
  );
};
