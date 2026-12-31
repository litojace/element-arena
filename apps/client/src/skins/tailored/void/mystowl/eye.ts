import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { IRON } from "./iron";

/** The eye that never closes, open on (0, 0), 22 wide: on its brow and its book. */
const LIDS = "M-11 0Q-5 -8.4 0 -8.4Q5 -8.4 11 0Q5 8.4 0 8.4Q-5 8.4 -11 0Z";
export const openEye = (k: Kit, name: string, transform: string) =>
  group(
    line(LIDS, "#05060b", 4.4) +
      flat(
        LIDS,
        k.radial(
          name,
          [0, 0, 11],
          [
            [0, "#ffffff"],
            [0.4, IRON.hot],
            [1, IRON.rune],
          ],
        ),
      ) +
      line(LIDS, IRON.hot, 1.2) +
      dot(0, 0, 5.4, 6.4, "#a0157a") +
      flat("M0 -6.4Q3 0 0 6.4Q-3 0 0 -6.4Z", "#0b0312") +
      dot(-2.4, -3, 1.5, 1.7, "#ffffff"),
    transform,
  );
