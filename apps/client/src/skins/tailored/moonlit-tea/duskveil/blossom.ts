import { flat, group, line, path } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { leaf } from "../bloom";
import { stick } from "../hairpin";

export const INK = "#431025";
/** Sesame flowers hang like small bells, pale violet, one under the other. */
const BELL =
  "M-3.4 0Q0 -3 3.4 0Q5.4 6 6 11Q9.6 13.4 8 17Q5 16.4 3.6 19Q0 21.6 -3.6 19Q-5 16.4 -8 17Q-9.6 13.4 -6 11Q-5.4 6 -3.4 0Z";
const bell = (k: Kit) =>
  k.form(
    BELL,
    k.linear(
      "sesame",
      [-6, 0, 6, 20],
      [
        [0, "#ffffff"],
        [0.5, "#f3e4fb"],
        [1, "#c69ee0"],
      ],
    ),
    line("M-1.6 2Q-3 9 -4 15M1.6 2Q3 9 4 15", "#b487d2", 1, 0.7) +
      flat("M-6 14Q0 18 6 14L4 19.6Q0 22 -4 19.6Z", "#8a4fae", 0.5),
  ) +
  path(
    "M-4.4 1.6Q0 -4 4.4 1.6Q2 3.4 0 1.8Q-2 3.4 -4.4 1.6Z",
    "#86b36a",
    ` stroke="${INK}" stroke-width="1.5"`,
  );
export const blossom = (k: Kit) =>
  stick(INK) +
  leaf(70, INK, { long: 19, wide: 4 }) +
  leaf(-70, INK, { long: 17, wide: 4 }) +
  line("M-8 -7Q2 -6 8 4", INK, 4.6) +
  line("M-8 -7Q2 -6 8 4", "#86b36a", 2.4) +
  group(bell(k), "translate(9 5) rotate(-16) scale(.92)") +
  group(bell(k), "translate(-3 -3) rotate(12)");
/** On the cloth: three sesame seeds, spilled. */
const seed = (x: number, y: number, turn: number, color: string) =>
  group(
    flat("M0 -3Q2.2 0.4 0 2.6Q-2.2 0.4 0 -3Z", color),
    `translate(${x} ${y}) rotate(${turn})`,
  );
export const PRINT =
  seed(-2.8, 0.6, -30, "#e9dcc8") +
  seed(2.4, -1.8, 40, "#cdb9d8") +
  seed(1.6, 3.4, 100, "#e9dcc8");
