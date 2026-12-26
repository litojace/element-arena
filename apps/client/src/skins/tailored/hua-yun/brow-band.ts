import { line, smooth, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../fabric";
import { flying } from "../ribbon";
import { headPast } from "../round-head";
import type { Kit } from "../types";

/**
 * A flat cotton band tied round the brow, its knot at the back of the head and
 * two ends that hang from it. It goes on round the head: cut where the head
 * turns away.
 */
const ROUND_BROW: Record<RedesignView, readonly Pt[]> = {
  down: [
    [50, 81],
    [78, 72],
    [100, 70.4],
    [122, 72],
    [150, 81],
  ],
  left: [
    [50, 77],
    [80, 71.6],
    [102, 72.6],
    [124, 76.4],
    [150, 87],
  ],
  up: [
    [50, 76],
    [78, 85.6],
    [100, 87],
    [122, 85.6],
    [150, 76],
  ],
};
/** The knot, and its two ends as they hang. */
const TIED: Partial<
  Record<RedesignView, { knot: Pt; ends: readonly (readonly Pt[])[] }>
> = {
  left: {
    knot: [143, 84],
    ends: [
      [
        [143, 84],
        [151, 90],
        [155, 101],
      ],
      [
        [143, 84],
        [147, 95],
        [146, 108],
      ],
    ],
  },
  up: {
    knot: [100, 87],
    ends: [
      [
        [100, 87],
        [92, 97],
        [88, 110],
      ],
      [
        [100, 87],
        [107, 98],
        [110, 113],
      ],
    ],
  },
};
export interface BrowBand {
  cloth: Fabric;
  ink: string;
  wide?: number;
  /** A line woven along its middle. */
  woven?: string;
  /** Moved to a champion's own brow. */
  lift?: number;
}
export const browBand = (
  k: Kit,
  dir: RedesignView,
  { cloth, ink, wide = 8, woven, lift = 0 }: BrowBand,
) => {
  const moved = (run: readonly Pt[]) => run.map(([x, y]): Pt => [x, y - lift]);
  const d = smooth(moved(ROUND_BROW[dir]), false),
    tied = TIED[dir];
  const edge = (by: number) => `<g transform="translate(0 ${by})">`;
  return (
    (tied?.ends ?? [])
      .map((run, i) => flying(k, `end${i}`, moved(run), [4, 8], cloth))
      .join("") +
    k.cut(line(d, ink, wide + 3.4), headPast(dir, 3.8)) +
    k.cut(
      line(d, cloth.base, wide) +
        `${edge(wide * 0.3)}${line(d, cloth.deep, wide * 0.34, 0.55)}</g>` +
        `${edge(-wide * 0.32)}${line(d, cloth.light, 1.3, 0.75)}</g>` +
        (woven ? line(d, woven, 1.8) : ""),
      headPast(dir, 2.1),
    ) +
    (tied ? knot(k, moved([tied.knot])[0], cloth) : "")
  );
};
const knot = (k: Kit, [x, y]: Pt, cloth: Fabric) =>
  k.form(
    `M${x - 5.4} ${y - 4.6}Q${x} ${y - 7} ${x + 5.4} ${y - 4.6}Q${x + 7} ${y} ${x + 5.4} ${y + 4.6}Q${x} ${y + 7} ${x - 5.4} ${y + 4.6}Q${x - 7} ${y} ${x - 5.4} ${y - 4.6}Z`,
    clothFill(k, "knot", cloth, [x - 6, y - 6, x + 6, y + 6]),
    line(
      `M${x - 2} ${y - 5}Q${x + 0.4} ${y} ${x - 2} ${y + 5}M${x + 2} ${y - 5}Q${x + 4} ${y} ${x + 2} ${y + 5}`,
      cloth.deep,
      1,
      0.7,
    ),
  );
