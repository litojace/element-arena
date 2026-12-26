import {
  group,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { bolt, stormCloud } from "../../props/storm-cloud";
import type { Kit } from "../../types";
import { AMBER, CLOUD, GILT } from "./cloth";

/** An amber band round the brow, with a storm cloud sewn to it. */
const BAND: Record<RedesignView, string> = {
  down: "M61.6 73.4Q100 55 138.4 73.4L140 80.4Q100 62 60 80.4Z",
  left: "M72 58Q104 56 138 82L139 89Q104 64 72 65Z",
  up: "M58.6 77Q100 62 141.4 77L142.4 84.4Q100 69.4 57.6 84.4Z",
};
const STITCHED: Record<RedesignView, readonly Pt[]> = {
  down: [
    [62, 77],
    [100, 60.6],
    [138, 77],
  ],
  left: [
    [73, 61.6],
    [106, 64],
    [137, 84],
  ],
  up: [
    [59, 80.6],
    [100, 68],
    [141, 80.6],
  ],
};
/** Its cloud, turned with the head in profile. */
const SEWN_ON: Partial<Record<RedesignView, string>> = {
  down: "translate(100 60)",
  left: "translate(80 58) rotate(-4) scale(.84 1)",
};
export const headband = (dir: RedesignView) => (k: Kit) => {
  const at = SEWN_ON[dir];
  return (
    k.form(
      BAND[dir],
      clothFill(k, "band", AMBER, [58, 66, 142, 78]),
      line(smooth(STITCHED[dir], false), AMBER.light, 1, 0.8),
    ) +
    (at
      ? group(
          stormCloud(k, "cloud", CLOUD) +
            group(bolt(k, "bolt", GILT), "translate(1 2)"),
          at,
        )
      : knot(k))
  );
};
/** Tied behind, its two ends hanging. */
const knot = (k: Kit) =>
  [-1, 1]
    .map((way) =>
      k.form(
        `M${100 + way} 72L${100 + way * 13} 90L${100 + way * 5.6} 92.6L${100 - way * 2} 76Z`,
        clothFill(k, `end${way > 0 ? "a" : "b"}`, AMBER, [92, 74, 108, 92]),
        "",
      ),
    )
    .join("") +
  k.form(
    "M93.6 69Q100 66 106.4 69Q108 73.6 106 78Q100 80.6 94 78Q92 73.6 93.6 69Z",
    clothFill(k, "knot", AMBER, [94, 68, 106, 79]),
    line(
      "M97.6 68.4Q99.6 73 97.4 78.4M102.6 68.4Q104.4 73 102.4 78.4",
      AMBER.deep,
      1,
      0.7,
    ),
  );
