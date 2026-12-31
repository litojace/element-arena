import { airLight, dot, flat, line } from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { GHOST, INK, ROPE } from "./cloth";

/** The net knotted round it: from its neck down, and once round the middle. */
const NET =
  "M0 6.6Q-12 14 -8 23Q-5 30 0 32.6M0 6.6Q12 14 8 23Q5 30 0 32.6M-11.4 15Q0 26 11.4 15M-9.6 27Q0 15.4 9.6 27";
/**
 * Its lamp: a round glass float in a net of rope, hung from (0, 0), a wisp
 * asleep in it.
 */
export const ghostFloat = (k: Kit) =>
  airLight(
    0,
    20,
    25,
    k.radial(
      "air",
      [0, 20, 25],
      [
        [0.35, GHOST, 0.6],
        [1, GHOST, 0],
      ],
    ),
  ) +
  line("M0 0V8", INK, 5) +
  line("M0 0V8", ROPE.base, 2.6) +
  lit(
    k.form(
      "M-13 20A13 13 0 1 1 13 20A13 13 0 1 1 -13 20Z",
      k.radial(
        "float",
        [0, 21, 14],
        [
          [0, "#f4fff8"],
          [0.5, "#b9ffe2"],
          [1, "#3fc99a"],
        ],
      ),
      flat(
        "M1 11.6Q6.6 17 5.8 22.6Q4.8 27.4 0 27.4Q-4.8 27.4 -5.8 22.6Q-5.6 19 -2.4 17Q1.4 15 1 11.6Z",
        "#20b98a",
      ) +
        line(
          "M-3.4 21.6Q-2.4 22.8 -1.4 21.6M1.4 21.6Q2.4 22.8 3.4 21.6",
          INK,
          1.1,
        ),
    ),
    GHOST,
  ) +
  line(NET, ROPE.deep, 2.4) +
  line(NET, ROPE.light, 1.1) +
  line("M-9.4 15.6Q-8.4 11.6 -4.8 9.8", "#ffffff", 2, 0.95) +
  dot(0, 7.4, 3.6, 2.8, INK) +
  dot(0, 7.2, 2.2, 1.5, ROPE.light) +
  // The net's end, a tuft of rope.
  line("M0 33L-2.6 38M0 33V39M0 33L2.6 38", INK, 3.8) +
  line("M0 33L-2.6 38M0 33V39M0 33L2.6 38", ROPE.base, 1.8);
