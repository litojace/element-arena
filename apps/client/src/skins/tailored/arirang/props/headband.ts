import {
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import { flying } from "../../ribbon";
import { headPast } from "../../round-head";
import type { Kit } from "../../types";

/**
 * A wrestler's or a fighter's headband: a flat band that goes on round the
 * head, knotted behind, its two ends hanging.
 */
export interface Headband {
  cloth: Fabric;
  ink: string;
  /** Its upper edge over the brow, and how deep it is. */
  y: number;
  deep: number;
  /** The same behind, where it sits lower. */
  behind: number;
}
/** Its upper edge round the head in each view, from where it is highest. */
const ROUND: Record<RedesignView, readonly Pt[]> = {
  down: [
    [48, 8],
    [78, 0.8],
    [100, 0],
    [122, 0.8],
    [152, 8],
  ],
  left: [
    [48, 6],
    [80, 0.6],
    [102, 0.8],
    [124, 4],
    [152, 14],
  ],
  up: [
    [48, -10],
    [78, -1],
    [100, 0],
    [122, -1],
    [152, -10],
  ],
};
/** Where it is tied, measured from that edge's own height. */
const TIED: Record<"left" | "up", Pt> = { left: [139.4, 9], up: [100, 0] };
/** How each end runs from the knot. */
const ENDS: Record<"left" | "up", readonly (readonly Pt[])[]> = {
  left: [
    [
      [0, 0],
      [9, 3],
      [15, 12],
      [14, 22],
    ],
    [
      [0, 1],
      [5, 9],
      [6, 19],
      [2, 28],
    ],
  ],
  up: [
    [
      [-1, 1],
      [-6, 9],
      [-8, 20],
      [-13, 29],
    ],
    [
      [1, 1],
      [6, 10],
      [7, 20],
      [12, 27],
    ],
  ],
};
const KNOT = "M-4.4 -4Q0 -6 4.4 -4Q6 0 4.4 4.2Q0 6 -4.4 4.2Q-6 0 -4.4 -4Z";
export const headband = (
  k: Kit,
  dir: RedesignView,
  { cloth, ink, y, deep, behind }: Headband,
) => {
  const top = dir === "up" ? behind : y,
    at = (down: number) =>
      smooth(
        ROUND[dir].map(([px, py]): Pt => [px, top + py + down]),
        false,
      ),
    middle = at(deep / 2);
  const band =
    k.cut(line(middle, ink, deep + 3.4), headPast(dir, 3)) +
    k.cut(
      line(middle, cloth.base, deep) +
        line(at(deep * 0.24), cloth.light, deep * 0.2, 0.7) +
        line(at(deep * 0.54), cloth.deep, 1, 0.5) +
        line(at(deep * 0.88), cloth.deep, deep * 0.24, 0.45),
      headPast(dir, 1.3),
    );
  if (dir === "down") return band;
  const [x, low] = TIED[dir],
    knotY = top + low + deep / 2;
  const ends = ENDS[dir]
    .map((run, i) =>
      flying(
        k,
        `end${i}`,
        run.map(([dx, dy]): Pt => [x + dx, knotY + dy]),
        [5, 8.4],
        cloth,
      ),
    )
    .join("");
  const knot = `<g transform="translate(${x} ${knotY})">${
    path(KNOT, clothFill(k, "bandknot", cloth, [-4, -4, 4, 4])) +
    flat("M-1.6 -4.4Q0.6 0 -1.6 4.8L0 4.8Q2 0 0 -4.6Z", cloth.deep, 0.7)
  }</g>`;
  // The ends hang from behind the band in profile, over the head from behind.
  return dir === "left" ? ends + band + knot : band + ends + knot;
};
