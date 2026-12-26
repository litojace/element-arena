import { group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";

import { BRASS, gear } from "../../props/clockwork";
import type { Kit } from "../../types";
import { PLUM } from "./cloth";

/**
 * A soft round cap that sits between the ears, gathered into a turned-up band;
 * two brass wheels on it, one driving the other.
 */
interface Cut {
  crown: string;
  band: string;
  gathers: string;
  edge: string;
  wheels?: string;
}
const CUT: Record<RedesignView, Cut> = {
  down: {
    crown:
      "M68 66Q62 52 74 44Q86 36 100 36Q114 36 126 44Q138 52 132 66Q100 52 68 66Z",
    gathers: "M84 57Q80 48 84 41M100 54V38M116 57Q120 48 116 41",
    band: "M67 62Q100 47 133 62L135 71Q100 56 65 71Z",
    edge: "M66.4 68.6Q100 53.6 133.6 68.6",
    wheels: "translate(100 55)",
  },
  left: {
    crown:
      "M68 62Q62 49 73 42Q86 35 102 37.6Q121 41 130 53Q138 65 137 80Q108 56 68 62Z",
    gathers: "M82 55Q78 47 81 41M99 55Q99 46 98 39M118 62Q123 53 119 45",
    band: "M66.6 58Q108 50 138 76Q140.6 80.6 139 86.6Q108 59.6 66 67Z",
    edge: "M66.2 64.8Q108 57 139.4 83.8",
    wheels: "translate(83 56) scale(.86 1)",
  },
  up: {
    crown:
      "M66 70Q60 53 73 44.6Q86 37 100 37Q114 37 127 44.6Q140 53 134 70Q100 82 66 70Z",
    gathers: "M82 72Q77 56 83 43M100 74V40M118 72Q123 56 117 43",
    band: "M64.4 65Q100 78 135.6 65L137 74Q100 87.4 63 74Z",
    edge: "M63.6 71.6Q100 84.6 136.4 71.6",
  },
};
export const cap = (dir: RedesignView) => (k: Kit) => {
  const { crown, band, gathers, edge, wheels } = CUT[dir];
  return (
    k.form(
      crown,
      clothFill(k, "crown", PLUM, [70, 40, 130, 66]),
      line(gathers, PLUM.deep, 1.8, 0.8) +
        line(
          gathers.replace(/M(\d+)/g, (_, x: string) => `M${+x - 2}`),
          PLUM.light,
          1,
          0.4,
        ),
    ) +
    k.form(
      band,
      clothFill(k, "capband", PLUM, [66, 58, 134, 72]),
      line(edge, BRASS.base, 1.8),
    ) +
    (wheels
      ? group(
          group(gear(k, "small", 6.4, 7), "translate(12.6 -4) rotate(12)") +
            gear(k, "large", 9.6, 9),
          wheels,
        )
      : "")
  );
};
