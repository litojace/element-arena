import { flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { MOSS, MOSS_DARK } from "../kit/cloth";

/** The hood of its cape, down: a soft bag between the shoulders. */
export const hoodDown = (k: Kit, dir: RedesignView) => {
  if (dir === "down") return "";
  const bag = k.form(
    "M-23 -8Q0 2 23 -8Q26 4 14 13Q0 22 -14 13Q-26 4 -23 -8Z",
    clothFill(k, "hood", MOSS_DARK, [-18, -6, 18, 14]),
    flat("M-26 -12H26V-3Q0 7 -26 -3Z", MOSS_DARK.deep, 0.7) +
      line("M-22 -4Q0 6.6 22 -4", MOSS.light, 1.6, 0.8) +
      line("M-9 5Q-6 11 0 15M10 4Q8 10 3 14", MOSS_DARK.deep, 1.5, 0.7),
  );
  return group(
    bag,
    dir === "up"
      ? "translate(100 120)"
      : "translate(124 121) rotate(-38) scale(.6 .84)",
  );
};
