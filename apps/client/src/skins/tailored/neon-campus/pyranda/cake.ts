import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { BERRY, INK, PINK, PLATE, SPONGE } from "./cloth";
import { softLight } from "../props/soft-light";

const strawberry = (k: Kit) =>
  k.form(
    "M-5 -4Q0 -7 5 -4Q5.4 1.6 0 5.4Q-5.4 1.6 -5 -4Z",
    k.linear(
      "berry",
      [-4, -5, 4, 5],
      [
        [0, BERRY.lit],
        [0.4, BERRY.mid],
        [1, BERRY.deep],
      ],
    ),
    [
      [-2, -1.4],
      [2, -1.4],
      [0, 1.6],
    ]
      .map(([x, y]) => dot(x, y, 0.6, 0.8, "#ffe6a0"))
      .join(""),
  ) +
  path(
    "M0 -4.4L-4.4 -3.4L-2.4 -6L-3 -8L0 -6.8L3 -8L2.4 -6L4.4 -3.4Z",
    "#6cc04a",
    ' stroke-width="1.3"',
  );
/**
 * The strawberry cake of the week on its plate, standing on (0, 0): pink cream
 * run down over the sponge, a berry on top.
 */
export const cake = (k: Kit) =>
  softLight(k, [0, -18, 25], "#ffe9a0") +
  k.form(
    "M-19 -4.4Q0 -9.6 19 -4.4Q15 2 0 2.4Q-15 2 -19 -4.4Z",
    k.linear(
      "plate",
      [-18, 0, 18, 0],
      [
        [0, PLATE.lit],
        [0.5, PLATE.mid],
        [1, PLATE.deep],
      ],
    ),
    line("M-16.4 -3.4Q0 1.6 16.4 -3.4", "#ffffff", 1.6),
  ) +
  k.form(
    "M-13.4 -19V-5.4Q0 -.6 13.4 -5.4V-19Z",
    k.linear(
      "sponge",
      [-13, 0, 13, 0],
      [
        [0, "#fff0c0"],
        [0.5, SPONGE],
        [1, "#cf8f4e"],
      ],
    ),
    line("M-14 -10Q0 -5.4 14 -10", "#fffaf0", 3.4) +
      line("M-14 -8.2Q0 -3.6 14 -8.2", BERRY.mid, 1.1),
  ) +
  k.form(
    "M-13.6 -20A13.6 4.8 0 0 1 13.6 -20V-14Q12 -10.6 10 -14Q8 -17 6.4 -12.6Q4 -7.4 1.6 -12.4Q-.6 -16 -3 -12Q-5.6 -8.6 -7.4 -13.4Q-9 -16.6 -11 -13.4Q-13 -11 -13.6 -15Z",
    k.linear(
      "icing",
      [-13, -22, 13, -10],
      [
        [0, "#ffe3ea"],
        [0.45, PINK],
        [1, "#df5f86"],
      ],
    ),
    flat("M-10.4 -20.6Q-4 -23.6 5 -23Q-3 -20.4 -10.4 -20.6Z", "#ffffff", 0.8),
  ) +
  [
    [-9, -20.4],
    [9, -20.4],
  ]
    .map(
      ([x, y]) => dot(x, y, 3.6, 3, INK) + dot(x, y - 0.2, 2.4, 1.9, "#fffaf0"),
    )
    .join("") +
  group(strawberry(k), "translate(0 -24.6) scale(1.1)");
