import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { GOLD } from "./cloth";

/**
 * Kim Quy, the Golden Turtle: gold leaf on the plates of its shell, each laid
 * a little inside its plate, so the shell's own seams stay between them.
 */
const PLATES: Record<RedesignView, readonly string[]> = {
  // The gown hides the shell from the front.
  down: [],
  left: [
    "M131 124.6L143 122.2L150.4 130.6L144.6 141.4L131.4 140.4L125 132Z",
    "M155.4 133H165.4Q165.4 143 159 151.4L149.4 143.8Z",
    "M133.4 146L144.6 147L151.6 154.4Q138 158.4 127.6 157.6Z",
  ],
  up: [
    "M87.4 113.8L100 107.6L112.6 113.8V130.2L100 137.4L87.4 130.2Z",
    "M80.6 114.4V130L61 138Q59.4 125 65.6 111.6Z",
    "M119.4 114.4V130L139 138Q140.6 125 134.4 111.6Z",
    "M82.4 135.4L97 143.6V155.8Q74 155.6 63 151.6L62 143.6Z",
    "M117.6 135.4L103 143.6V155.8Q126 155.6 137 151.6L138 143.6Z",
  ],
};
const leaf = (k: Kit, plate: string) =>
  line(plate, GOLD.deep, 2.4) +
  flat(
    plate,
    k.linear(
      "leaf",
      [70, 106, 140, 158],
      [
        [0, GOLD.light],
        [0.3, GOLD.base],
        [0.55, "#f7d468"],
        [1, "#b57a1e"],
      ],
    ),
  );
export const shell = ({ dir }: TailorView): TailoredLayers => ({
  wings: { over: (k) => PLATES[dir].map((plate) => leaf(k, plate)).join("") },
});
