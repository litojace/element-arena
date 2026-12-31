import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit } from "../../types";
import { fleece } from "../props/fleece";
import { DRYSUIT, FLEECE, INK } from "./cloth";

/** The drysuit's hood: round the whole head, open at the face. */
const SHELL: Record<RedesignView, string> = {
  down: "M69 121Q52 110 53 91Q54 76 63 65Q76 50 100 50Q124 50 137 65Q146 76 147 91Q148 110 131 121L128 114Q140 106 139 90Q136 66 100 64Q64 66 61 90Q60 106 72 114Z",
  left: "M76 60Q84 50 101 50Q125 50 136 67Q144 79 143 93Q142 111 128 119Q119 124 108 125L107 118Q120 104 117 88Q112 66 76 66Z",
  up: "M69 121Q52 110 53 91Q54 76 63 65Q76 50 100 50Q124 50 137 65Q146 76 147 91Q148 110 131 121Q117 127 100 127Q83 127 69 121Z",
};
/** Where the fleece runs, round the face. */
const EDGE: Record<"down" | "left", readonly Pt[]> = {
  down: [
    [70, 116],
    [62, 109],
    [58, 100],
    [57, 90],
    [59, 80],
    [65, 71.4],
    [73, 65.6],
    [82, 62],
    [91, 60.2],
    [100, 59.6],
    [109, 60.2],
    [118, 62],
    [127, 65.6],
    [135, 71.4],
    [141, 80],
    [143, 90],
    [142, 100],
    [138, 109],
    [130, 116],
  ],
  left: [
    [75, 63],
    [84, 61.6],
    [93, 63],
    [102, 67],
    [109.4, 73],
    [114.6, 81],
    [117.4, 90],
    [117.6, 99],
    [115, 108],
    [110, 116],
  ],
};
/** Its seams, sewn to the round of the head. */
const SEAMS: Record<RedesignView, readonly (readonly Pt[])[]> = {
  down: [],
  left: [
    [
      [104, 51],
      [124, 66],
      [131, 90],
      [124, 121],
    ],
  ],
  up: [
    [
      [88, 51],
      [77, 72],
      [75, 98],
      [84, 126],
    ],
    [
      [112, 51],
      [123, 72],
      [125, 98],
      [116, 126],
    ],
  ],
};
export const hood = (k: Kit, dir: RedesignView) =>
  `<g data-hat="worn">${k.form(
    SHELL[dir],
    clothFill(k, "hood", DRYSUIT, [58, 52, 142, 112]),
    SEAMS[dir]
      .map(
        (run, i) =>
          fold(k, `hood${i}`, run, 8, DRYSUIT, { depth: 0.5 }) +
          line(smooth(run, false), DRYSUIT.light, 1.3, 0.8),
      )
      .join("") +
      (dir === "up"
        ? flat("M60 116Q100 132 140 116V130H60Z", DRYSUIT.deep, 0.4)
        : ""),
  )}</g>` + (dir === "up" ? "" : fleece(EDGE[dir], FLEECE, INK, 5.4));
