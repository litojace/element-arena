import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { leaf } from "../bloom";
import { stick } from "../hairpin";

export const INK = "#461221";
/** One roasted chestnut, its leaves, and the tree's cream catkins behind it. */
const catkin = (turn: number) =>
  group(
    line("M0 0Q3 10 0 20", INK, 7.6) +
      line("M0 0Q3 10 0 20", "#f3e2a6", 5) +
      [3, 7, 11, 15, 19]
        .map((y, i) => dot(i % 2 ? 2.6 : -0.6, y, 1.4, 1.4, "#fffbe4"))
        .join(""),
    `rotate(${turn})`,
  );
const nut = (k: Kit) =>
  k.form(
    "M0 -12.6Q1.6 -9.6 6.4 -7.4Q12.4 -3 11 4.4Q8.6 10.6 0 10.6Q-8.6 10.6 -11 4.4Q-12.4 -3 -6.4 -7.4Q-1.6 -9.6 0 -12.6Z",
    k.linear(
      "nut",
      [-8, -8, 8, 10],
      [
        [0, "#c47a45"],
        [0.5, "#8d4526"],
        [1, "#5a2416"],
      ],
    ),
    flat("M-14 5.4Q0 1.6 14 5.4V14H-14Z", "#dcb27e") +
      line("M-11.4 5Q0 1.6 11.4 5", "#4a1c14", 1.2) +
      line("M-6.6 -3.6Q-4.4 -6.4 -1.8 -7.4", "#ffd7a8", 2.2, 0.95),
  );
export const blossom = (k: Kit) =>
  stick(INK, "#6b4a2c") +
  catkin(-64) +
  catkin(-26) +
  leaf(72, INK, { long: 24, wide: 6, base: "#6d9a45" }) +
  leaf(-80, INK, { long: 20, wide: 5.4, base: "#6d9a45" }) +
  leaf(24, INK, { long: 20, wide: 5.4, base: "#8db556" }) +
  nut(k);
/** On the cloth: a chestnut. */
export const PRINT =
  flat(
    "M0 -4.6Q0.8 -3.2 3 -2.2Q5 0 4 2.6Q0 4.6 -4 2.6Q-5 0 -3 -2.2Q-0.8 -3.2 0 -4.6Z",
    "#8a4a30",
  ) +
  flat("M-4.2 1.6Q0 0.4 4.2 1.6Q3.6 3.6 0 3.7Q-3.6 3.6 -4.2 1.6Z", "#f2d9b0");
