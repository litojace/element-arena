import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { onTheWing } from "../../../carry-strap";
import { slungProp } from "../../../modern-designs";
import { plate } from "../../armor/steel";
import type { Kit } from "../../types";
import { CHROME, INK } from "../props/paint";
import { softLight } from "../../neon-campus/props/soft-light";
import { BLUSH, BRASS, THOUGHT } from "./cloth";

/** The robot chick it is teaching, round as an egg, standing on (0, 0). */
const chick = (k: Kit, behind: boolean) =>
  softLight(k, [0, -8, 20], THOUGHT) +
  line("M-4 -2V2M4 -2V2", INK, 4) +
  line("M-7 2.6H-1.6M1.6 2.6H7", INK, 4) +
  line("M-6.6 2.6H-2M2 2.6H6.6", BRASS.base, 1.8) +
  line("M0 -28Q1 -33 4 -34", INK, 3.6) +
  line("M0 -28Q1 -33 4 -34", CHROME.base, 1.6) +
  dot(4.4, -34.4, 2.4, 2.4, INK) +
  dot(4.4, -34.4, 1.4, 1.4, BRASS.base) +
  plate(
    k,
    "egg",
    "M0 -28.6Q10 -28.6 12 -14Q13.4 -1 0 -1Q-13.4 -1 -12 -14Q-10 -28.6 0 -28.6Z",
    BLUSH,
    { span: [-10, -24, 11, -4], rim: 1 },
  ) +
  path(
    "M-11.6 -13Q-17 -11 -15.6 -5Q-12 -5 -10.8 -8Z",
    BRASS.base,
    ' stroke-width="1.8"',
  ) +
  path(
    "M11.6 -13Q17 -11 15.6 -5Q12 -5 10.8 -8Z",
    BRASS.base,
    ' stroke-width="1.8"',
  ) +
  (behind
    ? line("M-6 -20H6M-6 -16H6", BLUSH.deep, 1.6)
    : dot(-4.4, -19.4, 2.7, 3.1, INK) +
      dot(4.4, -19.4, 2.7, 3.1, INK) +
      dot(-5, -20.6, 1, 1, "#ffffff") +
      dot(3.8, -20.6, 1, 1, "#ffffff") +
      path("M-2.4 -17H2.4L0 -13.6Z", BRASS.base, ' stroke-width="1.4"') +
      dot(0, -7.6, 4.8, 4.4, INK) +
      dot(0, -7.6, 3.6, 3.2, THOUGHT) +
      dot(-0.8, -8.4, 1.5, 1.2, "#ffffff"));
/** The edge of the wing folded round it. */
const feather =
  path("M9 -2Q4 -13 -8 -11Q-14 -7 -10 -1Q-3 5 4 4Q9 3 9 -2Z", "#ff8fce") +
  line("M6 -3Q0 -8 -7 -7", "#ffe0f2", 1.3) +
  line("M1 -6L0 -2.4M5 -3L3 .4", INK, 1.1, 0.7);
const AT: Record<RedesignView, string> = {
  down: "translate(45 162) scale(1.14)",
  left: "translate(58 162) scale(1.14)",
  up: "translate(155 162) scale(1.14)",
};
export const heldChick = (k: Kit, dir: RedesignView) =>
  onTheWing(
    slungProp(
      "robot-chick",
      group(
        chick(k, dir === "up") +
          group(
            feather,
            dir === "up" ? "translate(-15 1) scale(-1 1)" : "translate(15 1)",
          ),
        AT[dir],
      ),
    ),
  );
