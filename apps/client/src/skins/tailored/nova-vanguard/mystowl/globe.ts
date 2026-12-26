import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { onTheWing } from "../../../carry-strap";
import { slungProp } from "../../../modern-designs";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { starPath } from "../kit/light";
import { BRASS, INK, STARLIGHT } from "./cloth";

/** A globe of the night sky, in a brass arc on a handle; held at (0, 0). */
const globe = (k: Kit) =>
  path("M-3 8L-3.6 -9H3.6L3 8Q0 10.6 -3 8Z", BRASS.mid, ' stroke-width="1.9"') +
  line("M-1.2 -7V6", BRASS.lit, 1.2) +
  line("M12.6 -33A15.6 15.6 0 0 1 -12 -14", INK, 6) +
  dot(0, -24, 13.4, 13.4, INK) +
  lit(
    dot(
      0,
      -24,
      11.6,
      11.6,
      k.radial(
        "sky",
        [-4, -29, 16],
        [
          [0, "#a9b8ff"],
          [0.5, "#4a47b8"],
          [1, "#221c66"],
        ],
      ),
    ) +
      line("M-7 -20L-1 -27L6 -23L8 -30", "#dfe8ff", 1.2) +
      group(flat(starPath(3.6), "#ffffff"), "translate(-1 -27)") +
      dot(-7, -20, 1.5, 1.5, "#ffffff") +
      dot(6, -23, 1.6, 1.6, "#ffffff") +
      dot(1, -16.4, 1.2, 1.2, "#ffffff"),
    STARLIGHT,
  ) +
  line("M-8.4 -29.4Q-6.6 -33 -2.6 -33.6", "#ffffff", 2, 0.9) +
  line("M12.6 -33A15.6 15.6 0 0 1 -12 -14", BRASS.mid, 3.4) +
  dot(12.4, -33.4, 2.9, 2.9, INK) +
  dot(12.4, -33.4, 1.6, 1.6, BRASS.lit) +
  path("M-5.6 -10.4H5.6L4 -5.6H-4Z", BRASS.mid, ' stroke-width="1.8"');
/** A feather of the wing, folded over the handle. */
const feather =
  path("M12 7Q8 -7 -6 -9Q-12 -6 -9 0Q-3 8 5 10Q10 10.6 12 7Z", "#9b72dc") +
  line("M9 6Q2 -2 -6 -5", "#e9d8ff", 1.3) +
  line("M2 -4.6L1 -1.4M6 0L4 3", INK, 1.1, 0.7);
const AT: Record<RedesignView, string> = {
  down: "translate(43 154) rotate(-12) scale(1.1)",
  left: "translate(61 154) rotate(-18) scale(1.1)",
  up: "translate(157 154) rotate(12) scale(1.1)",
};
/** In the wing, on its own layer, so it goes with it. */
export const skyGlobe = (k: Kit, dir: RedesignView) =>
  onTheWing(slungProp("sky-globe", group(globe(k) + feather, AT[dir])));
