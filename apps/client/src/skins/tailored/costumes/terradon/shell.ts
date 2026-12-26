import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { GOLD } from "./cloth";

/**
 * Kim Quy, the Golden Turtle: gold leaf on the plates of its shell, each laid
 * a little inside its plate, so the shell's own seams stay between them.
 */
export const PLATES: Record<RedesignView, readonly string[]> = {
  // The gown hides these, but Shell Up draws the body in and leaves them.
  down: [
    "M88.6 128.6L100 123L111.4 128.6V139.6L100 146L88.6 139.6Z",
    "M57.4 128.2L72 124.8L83.4 128.8V138L74 135.2L58.4 138.6Z",
    "M142.6 128.2L128 124.8L116.6 128.8V138L126 135.2L141.6 138.6Z",
    "M61.4 144.4L74 141.2L84.6 143.8L97.4 151V154.6Q76 154.4 64 148.6Z",
    "M138.6 144.4L126 141.2L115.4 143.8L102.6 151V154.6Q124 154.4 136 148.6Z",
  ],
  left: [
    // The first two are ahead of the middle plate: only Shell Up shows them.
    "M109 121L125 122.4L119.6 129.2H109Z",
    "M109 135H120.4L126.6 143.6L121.6 153.6Q114 152.6 109.4 150.6Z",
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
