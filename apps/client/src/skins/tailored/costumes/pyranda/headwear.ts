import { group, line, path, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { headscarf } from "../../props/crow-beak-scarf";
import type { TailoredLayers, TailorView } from "../../types";

/** The seller's khăn mỏ quạ; its ears come up through it. */
/**
 * How its corners hang: in profile close, clear of the flame on its tail, and
 * from behind short, over the pole and between the arms.
 */
const CORNERS: Partial<Record<RedesignView, readonly (readonly Pt[])[]>> = {
  left: [
    [
      [137, 108],
      [143, 115],
      [140, 124],
      [144, 132],
    ],
    [
      [134, 108],
      [133, 118],
      [128, 126],
      [130, 136],
    ],
  ],
  up: [
    [
      [98, 116],
      [92.6, 122],
      [94, 129],
      [88, 136],
    ],
    [
      [102, 116],
      [108, 122.6],
      [106.4, 130],
      [113, 137.6],
    ],
  ],
};
/**
 * The lotus petal its bead of worry is in this skin (pyranda-sweat.ts), once
 * more on the scarf, which would cut it.
 */
const PETAL_AT: Record<"down" | "left", Pt> = {
  down: [135, 76],
  left: [119, 78],
};
const petal = (at: Pt) =>
  group(
    path(
      "M0 -11Q6 -4 5 3Q3 8 0 8Q-3 8 -5 3Q-6 -4 0 -11Z",
      "#ffb6cf",
      ' stroke-width="1.6"',
    ) + line("M0 -7Q-1 0 0 6", "#ff86ae", 1.3),
    `translate(${at.join(" ")}) scale(1.08)`,
  );
export const headwear = ({ dir }: TailorView): TailoredLayers => ({
  head: {
    over: (k) => headscarf(k, dir, CORNERS[dir]),
    leftSide: () => (dir === "up" ? "" : petal(PETAL_AT[dir])),
  },
});
