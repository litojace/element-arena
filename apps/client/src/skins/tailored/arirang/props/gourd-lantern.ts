import {
  airLight,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit } from "../../types";

/**
 * A dried gourd hollowed out for a lantern, a round window cut in its side,
 * with a goblin fire (dokkaebi-bul) for its light.
 */
const GOURD =
  "M-3 6Q-8.6 8.4 -9 14Q-9 17.4 -7 19.6Q-15.6 23.4 -15.8 32.6Q-15.4 44.4 0 44.8Q15.4 44.4 15.8 32.6Q15.6 23.4 7 19.6Q9 17.4 9 14Q8.6 8.4 3 6Z";
const WINDOW = "M-9.4 32.6A9.4 8.8 0 1 1 9.4 32.6A9.4 8.8 0 1 1 -9.4 32.6Z";
const FLAME =
    "M0 40Q-6.8 39.6 -6.4 33.6Q-6 29.8 -3 28.4Q-3 31 -1.4 31.4Q-1.8 26 2.4 23.6Q2 27.4 4.6 29.8Q7 32.4 6.2 35.6Q5 39.8 0 40Z",
  HEART =
    "M0.2 39Q-3.4 38.6 -3.2 35.4Q-2.6 33 -0.4 32.4Q0.2 30.4 1.6 29.6Q1.8 32 3.2 33.8Q4 38 0.2 39Z";
export interface GourdLantern {
  /** The end of what it hangs from. */
  from: Pt;
  ink: string;
  /** Seen from behind, its window is on the other side. */
  back?: boolean;
}
export const gourdLantern = (
  k: Kit,
  { from: [x, y], ink, back = false }: GourdLantern,
) =>
  group(
    airLight(
      0,
      32,
      26,
      k.radial(
        "goblin",
        [0, 32, 26],
        [
          [0, "#5fd8ff", 0.5],
          [1, "#5fd8ff", 0],
        ],
      ),
    ) +
      line("M0 -1V7", ink, 3.6) +
      line("M0 -1V7", "#e6bd5c", 1.7) +
      k.form(
        GOURD,
        k.radial(
          "gourd",
          [-5, 24, 26],
          [
            [0, "#fff0c2"],
            [0.45, "#eeb95a"],
            [1, "#a35f22"],
          ],
        ),
        line("M-7.4 19.4Q0 22.6 7.4 19.4", "#8a4c18", 1.4, 0.6) +
          line("M-5.8 11Q-5 8.8 -2.6 8.4", "#ffffff", 1.6, 0.8) +
          (back
            ? line("M-12 30Q-11 25 -7 23.4", "#ffffff", 1.8, 0.7)
            : path(WINDOW, "#123a5c", ` stroke="${ink}" stroke-width="1.8"`) +
              lit(flat(FLAME, "#3fb8ff") + flat(HEART, "#e4fbff"), "#5fd8ff")),
      ) +
      path(
        "M-3.6 4.6Q0 3.2 3.6 4.6L3 7.6Q0 8.6 -3 7.6Z",
        "#6b8f3a",
        ` stroke="${ink}" stroke-width="1.4"`,
      ),
    `translate(${x} ${y})`,
  );
