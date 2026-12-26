import { airLight, dot, group, line } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { lit } from "../../glow";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { BRASS, CHANNEL, SONAR } from "./cloth";

/** A sonar globe, its brass cup on (0, 0): the deep in it, and what moves there. */
const globe = (k: Kit) =>
  airLight(
    0,
    -15,
    26,
    k.radial(
      "air",
      [0, -15, 26],
      [
        [0.35, SONAR, 0.55],
        [1, SONAR, 0],
      ],
    ),
  ) +
  k.form(
    "M-13 -15A13 13 0 1 1 13 -15A13 13 0 1 1 -13 -15Z",
    k.radial(
      "globe",
      [-3, -19, 17],
      [
        [0, "#8ff5e2"],
        [0.5, "#2f8f9c"],
        [1, CHANNEL],
      ],
    ),
    lit(
      line(
        "M-13 -15A13 5 0 0 0 13 -15M0 -28A5 13 0 0 0 0 -2",
        SONAR,
        1.1,
        0.8,
      ) +
        line("M0 -14L8.6 -21.6", "#ffffff", 1.5, 0.9) +
        dot(5.4, -11, 1.7, 1.7, "#ffffff") +
        dot(-5.6, -9.4, 1.3, 1.3, SONAR) +
        dot(-3.6, -21, 1.2, 1.2, SONAR),
      SONAR,
    ) + line("M-9.4 -17Q-9 -23.4 -3.6 -25.4", "#ffffff", 2.4, 0.95),
  ) +
  k.form(
    "M-9.4 -6.4Q0 -1.6 9.4 -6.4Q8.6 2.4 0 2.8Q-8.6 2.4 -9.4 -6.4Z",
    k.linear(
      "cup",
      [-8, -5, 8, 2],
      [
        [0, BRASS.light],
        [0.5, BRASS.base],
        [1, BRASS.deep],
      ],
    ),
    line("M-6.8 -3.4Q0 0 6.8 -3.4", BRASS.light, 1.2),
  );
/** Where the tip of the arm that holds it curls up. */
const AT: Record<"down" | "left" | "up", string> = {
  down: "translate(45 125)",
  left: "translate(56 129) scale(.88)",
  up: "translate(155 125)",
};
/** In the curl of its left arm, whose tip comes up in front of the cup. */
export const heldGlobe = ({ dir, arms }: TailorView): TailoredLayers => {
  if (arms === "raised") return {};
  const drawn = (k: Kit) =>
    heldUp(slungProp("sonar-globe", group(globe(k), AT[dir])));
  return dir === "up" ? { armR: { under: drawn } } : { armL: { under: drawn } };
};
