/** The one plank a knock drives out: the middle one of the box's left or right
 *  side, straight outward, its sawn ends to the front and the back. Nothing else
 *  on the box moves. */
import { BODY } from "./box-panels";
import { piece, type BoardSide } from "./box-side-board";
import { BOX } from "./box-size";
import type { Spot3 } from "./box-view";
import { PLANK_SEAMS } from "./box-wood";

export interface KnockedPlank {
  /** Whoever leans on the box feels it: it is the plank on that side. */
  side: "left" | "right";
  /** 0 to 1: a hard knock. */
  out: number;
}
const FARTHEST = 4.6;
const SAWN = "#b27a45";

export function knockedPlank({ side, out }: KnockedPlank): BoardSide[] {
  const way = side === "right" ? 1 : -1,
    [low, high] = PLANK_SEAMS,
    x = [BOX.half, BOX.half + FARTHEST * out].map((it) => it * way),
    // From the picture's left, whichever side it is on.
    [a, b] = side === "right" ? x : [x[1], x[0]],
    z = BOX.deep / 2;
  const whole = BODY[side],
    [cornerX, ...corner] = whole.corner;
  const [near, far] = side === "right" ? [-z, z] : [z, -z];
  const outer: Spot3[] = [
    [x[1], high, near],
    [x[1], high, far],
    [x[1], low, far],
    [x[1], low, near],
  ];
  return [
    piece(
      [
        [a, high, -z],
        [b, high, -z],
        [b, low, -z],
        [a, low, -z],
      ],
      SAWN,
    ),
    piece(
      [
        [b, high, z],
        [a, high, z],
        [a, low, z],
        [b, low, z],
      ],
      SAWN,
    ),
    piece(
      [
        [a, high, z],
        [b, high, z],
        [b, high, -z],
        [a, high, -z],
      ],
      SAWN,
    ),
    piece(
      [
        [a, low, -z],
        [b, low, -z],
        [b, low, z],
        [a, low, z],
      ],
      SAWN,
    ),
    {
      spots: outer,
      panel: { ...whole, corner: [cornerX + x[1] - x[0], ...corner] },
    },
  ];
}
