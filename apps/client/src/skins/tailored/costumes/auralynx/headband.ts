import { line, path, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, fabric } from "../../fabric";
import { flying } from "../../ribbon";
import type { Kit, TailoredLayers, TailorView } from "../../types";

/**
 * A red cotton band round the brow, edged in the belt's yellow and tied
 * behind; its own ice crystal stands before it.
 */
const RED = fabric("cotton", "#d6312f"),
  EDGE = "#ffcf4a";
const BAND: Record<RedesignView, string> = {
  down: "M59 74.4Q78 68.6 100 68.6Q122 68.6 141 74.4L143 82Q122 76.8 100 76.8Q78 76.8 57 82Z",
  left: "M61 71.4Q78 68 100 69.4Q124 71.4 143.4 80L145.4 88Q124 79.8 100 77.6Q78 76.4 59.4 79.2Z",
  up: "M57 82Q60 77 61 75Q78 82.6 100 82.6Q122 82.6 139 75Q141 78 143 82Q124 91 100 91Q76 91 57 82Z",
};
const EDGES: Record<RedesignView, string> = {
  down: "M58.6 76Q78 70.4 100 70.4Q122 70.4 141.4 76M57.4 80.4Q78 75 100 75Q122 75 142.6 80.4",
  left: "M60.6 73Q78 69.8 100 71.2Q124 73.2 143.8 81.8M59.8 77.6Q78 74.6 100 75.8Q124 78 145 86.2",
  up: "M59.6 77Q78 84.4 100 84.4Q122 84.4 140.4 77M58 81Q78 89.2 100 89.2Q122 89.2 142 81",
};
const TAILS: Record<RedesignView, readonly (readonly Pt[])[]> = {
  // Their ends, past the cheek.
  down: [
    [
      [136, 82],
      [148, 80],
      [158, 86],
      [169, 83],
    ],
    [
      [136, 84],
      [147, 88],
      [154, 97],
      [165, 100],
    ],
  ],
  left: [
    [
      [142, 85],
      [153, 82],
      [161, 89],
      [173, 85],
    ],
    [
      [142, 86],
      [151, 93],
      [156, 103],
      [167, 106],
    ],
  ],
  up: [
    [
      [98, 88],
      [90, 96],
      [92, 106],
      [84, 116],
    ],
    [
      [102, 88],
      [111, 97],
      [108, 108],
      [117, 119],
    ],
  ],
};
const tails = (k: Kit, dir: RedesignView) =>
  TAILS[dir].map((run, i) => flying(k, `tail${i}`, run, [5, 9], RED)).join("");
const knot = (x: number, y: number) =>
  path(
    `M${x - 5} ${y - 4.4}Q${x} ${y - 6.6} ${x + 5} ${y - 4.4}Q${x + 6.6} ${y} ${x + 5} ${y + 4.4}Q${x} ${y + 6.6} ${x - 5} ${y + 4.4}Q${x - 6.6} ${y} ${x - 5} ${y - 4.4}Z`,
    RED.base,
    ' stroke-width="1.9"',
  ) +
  line(
    `M${x - 1.6} ${y - 4.6}Q${x + 0.6} ${y} ${x - 1.6} ${y + 4.6}`,
    RED.deep,
    1.2,
    0.9,
  );

export const headband = ({ dir }: TailorView): TailoredLayers => ({
  ...(dir === "down" && { earFar: { under: (k: Kit) => tails(k, dir) } }),
  head: {
    over: (k) =>
      (dir === "left" ? tails(k, dir) : "") +
      k.form(
        BAND[dir],
        clothFill(k, "band", RED, [60, 66, 142, 88]),
        line(EDGES[dir], EDGE, 1.5),
      ) +
      (dir === "left" ? knot(142, 84) : "") +
      (dir === "up" ? tails(k, dir) + knot(100, 87) : ""),
  },
});
