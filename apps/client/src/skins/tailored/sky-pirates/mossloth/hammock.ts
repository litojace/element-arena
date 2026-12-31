import { group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { CANVAS, INK, RED, ROPE } from "./cloth";

/** Its hammock rolled up and tied, `half` to a side, about (0, 0). */
const roll = (k: Kit, half: number) =>
  k.form(
    `M${-half} -8Q0 -10.4 ${half} -8Q${half + 4} 0 ${half} 8Q0 10.4 ${-half} 8Q${-half - 4} 0 ${-half} -8Z`,
    clothFill(k, "roll", CANVAS, [-half, -8, half * 0.7, 9]),
    line(
      `M${-half} -2Q0 -4 ${half} -2M${-half} 3.4Q0 2 ${half} 3.4`,
      CANVAS.deep,
      1.3,
      0.7,
    ) +
      [-0.8, 0.8]
        .map((s) => line(`M${half * s} -12V12`, RED.base, 3, 0.9))
        .join(""),
  ) +
  [-0.46, 0.46]
    .map((s) => {
      const d = `M${(half * s).toFixed(1)} -9.4Q${(half * s + 2.4).toFixed(1)} 0 ${(half * s).toFixed(1)} 9.4`;
      return line(d, INK, 5.6) + line(d, ROPE.mid, 3) + line(d, ROPE.lit, 1);
    })
    .join("");
/** The roll from its end: canvas wound round and round. */
const end =
  path("M-9 0A9 9 0 1 1 9 0A9 9 0 1 1 -9 0Z", CANVAS.base, "") +
  line("M6 0A6 6 0 1 1 0 -6M3 0A3 3 0 1 1 0 -3", CANVAS.deep, 1.5) +
  line("M-6 -3.4A7 7 0 0 1 -1 -7", CANVAS.light, 1.6);
/** Across its back, above the moss. */
const AT: Record<RedesignView, (k: Kit) => string> = {
  down: (k) => group(roll(k, 48), "translate(100 119)"),
  left: () => group(end, "translate(125 121) scale(.84)"),
  up: (k) => group(roll(k, 40), "translate(100 118)"),
};
export const hammock = (k: Kit, dir: RedesignView) =>
  slungProp("hammock", AT[dir](k));
