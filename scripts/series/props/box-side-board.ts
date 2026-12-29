/** The board that makes the box's right-hand side, sprung out at the top, its
 *  foot where it was: a dark gap, and the board with its sawn edges. */
import type { Panel } from "./box-panels";
import { BOX } from "./box-size";
import type { Spot3 } from "./box-view";

const FAR = 13,
  THICK = 5;
const DARK = "#2a1710",
  SAWN = "#c08a50";

/** One side of what stands there: one color, or as much of a side's picture as
 *  is within its corners. */
export interface BoardSide {
  spots: Spot3[];
  panel: Panel;
  color?: string;
}
/** Flat pieces by their corners from the upper left, as seen from outside. */
export const piece = (spots: readonly Spot3[], color?: string): BoardSide => {
  const [a, b] = spots,
    d = spots[spots.length - 1],
    way = (from: Spot3, to: Spot3) => {
      const it = [to[0] - from[0], to[1] - from[1], to[2] - from[2]] as const;
      return { it, long: Math.hypot(...it) };
    },
    across = way(a, b),
    down = way(a, d),
    one = ({ it, long }: typeof across, by = long): Spot3 => [
      it[0] / by,
      it[1] / by,
      it[2] / by,
    ];
  return {
    spots: [...spots],
    color,
    panel: {
      side: "right",
      corner: a,
      across: one(across),
      down: one(down, color ? undefined : BOX.tall),
      wide: across.long,
      high: color ? down.long : BOX.tall,
    },
  };
};
/** Sprung out by `out`: 1 the most. */
export function sprungBoard(out: number): BoardSide[] {
  const { half, tall, deep } = BOX,
    thick = Math.min(1, out * 3) * THICK,
    far = half + FAR * out;
  /** Its outline from the front: x and y. */
  const top = [half, tall - 2],
    inner = [far, tall - 1],
    outer = [far + thick, tall - 2],
    foot = [half + thick * 0.6, 2],
    hinge = [half, 3];
  const near = ([x, y]: number[]): Spot3 => [x, y, -deep / 2],
    back = ([x, y]: number[]): Spot3 => [x, y, deep / 2];
  return [
    piece([near(top), near(inner), near(hinge)], DARK),
    piece([near(inner), near(outer), near(foot), near(hinge)], SAWN),
    piece([back(inner), back(top), back(hinge)], DARK),
    piece([back(outer), back(inner), back(hinge), back(foot)], SAWN),
    piece([back(top), back(inner), near(inner), near(top)], DARK),
    piece([back(inner), back(outer), near(outer), near(inner)], SAWN),
    piece([near(outer), back(outer), back(foot), near(foot)]),
  ];
}
