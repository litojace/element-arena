import {
  airLight,
  dot,
  flat,
  group,
  line,
} from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { INK } from "./cloth";

const BRASS = "#d99a36",
  LIT = "#ffe9a8",
  DEEP = "#7e4e18";
/** A street lamp of the thirties where its lantern hangs: stepped brass, frosted panes, a fan of rays. */
export const lamp = (k: Kit) => {
  const brass = k.linear(
    "brass",
    [-12, 0, 12, 0],
    [
      [0, BRASS],
      [0.35, LIT],
      [0.65, BRASS],
      [1, DEEP],
    ],
  );
  return group(
    airLight(
      0,
      20,
      28,
      k.radial(
        "glow",
        [0, 20, 28],
        [
          [0.3, "#ffd98a", 0.6],
          [1, "#ffc04a", 0],
        ],
      ),
    ) +
      line("M0 -2V6", INK, 4.6) +
      line("M0 -2V6", BRASS, 2.4) +
      lit(
        k.form(
          "M-11.4 13H11.4L7.4 33H-7.4Z",
          k.linear(
            "pane",
            [0, 12, 0, 33],
            [
              [0, "#fff9dd"],
              [0.6, "#ffdf8c"],
              [1, "#ffb84a"],
            ],
          ),
          flat(
            "M-3 33L-7.6 13H-4.6L-.8 33ZM3 33L7.6 13H4.6L.8 33Z",
            "#ffffff",
            0.6,
          ),
        ),
        "#ffd070",
      ) +
      line("M-4.6 33L-7 13M0 33V13M4.6 33L7 13", DEEP, 1.3) +
      k.form(
        "M-4 4H4V7H8.6V10H13V14H-13V10H-8.6V7H-4Z",
        brass,
        line("M-8.6 10H8.6M-4 7H4", DEEP, 1),
      ) +
      k.form(
        "M-9 32H9V35.6H5V38.6H-5V35.6H-9Z",
        brass,
        line("M-5 35.6H5", DEEP, 1),
      ) +
      dot(0, 41, 2.9, 2.9, INK) +
      dot(0, 40.8, 1.7, 1.7, LIT),
    "translate(179 98)",
  );
};
