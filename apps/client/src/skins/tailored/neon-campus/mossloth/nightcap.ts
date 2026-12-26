import { dot, group, line, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { ringEdges } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { CAP, INK, MOON, WOOL } from "./cloth";

/** A long cap for bed in one piece, its end flopped over beside the head. */
const FLOPPED = {
  shape:
    "M65 68Q68 45 95 40Q128 32 147 48Q158 59 156 78L145 79Q144 67 134 61L135 68Q100 73 65 68Z",
  /** Where it bunches as it turns over, and the light on its top. */
  folds: "M104 46Q122 45 134 60M118 41Q138 45 148 62M88 50Q80 56 77 66",
  shine: "M76 56Q84 46 100 43.6Q124 39 139 50",
  end: [151, 84],
} as const;
const flopped = (k: Kit) =>
  k.form(
    FLOPPED.shape,
    clothFill(k, "cap", CAP, [66, 40, 154, 74]),
    line(FLOPPED.folds, CAP.deep, 1.6, 0.6) +
      line(FLOPPED.shine, CAP.light, 3, 0.6),
  ) +
  group(
    dot(0, 0, 8.6, 8.6, INK) +
      dot(0, 0, 7, 7, WOOL.base) +
      line(
        "M-4.6 -2Q-2 -5 1 -4.4M-3 2.4Q0 .6 3.6 1.6M-1 5Q2 4.6 4.6 2.6",
        WOOL.deep,
        1.3,
      ),
    `translate(${FLOPPED.end.join(" ")})`,
  );
/** Its woolen edge, rolled up round the brow. */
const cuff = (dir: RedesignView) => {
  const edges = ringEdges(
    { head: "mossloth", brow: 70, nape: 75, tall: 9, thick: 0 },
    dir,
  );
  const roll = smooth(edges(0.5), false);
  return (
    line(roll, INK, 12.4) +
    line(roll, WOOL.base, 8.6) +
    line(smooth(edges(0.86), false), WOOL.deep, 1.5, 0.6) +
    line(roll, MOON, 1.7)
  );
};
export const nightcap = (k: Kit, dir: RedesignView) =>
  `<g data-hat="worn">${
    dir === "up"
      ? group(flopped(k), "translate(200 0) scale(-1 1)")
      : flopped(k)
  }${cuff(dir)}</g>`;
