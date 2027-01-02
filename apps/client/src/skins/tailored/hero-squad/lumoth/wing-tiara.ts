import { bandFrontEnd, onEdge } from "../../props/edge-on";
import { dot, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { standingRound } from "../../alma-mexicana/props/round-crown";
import type { TiltedRing } from "../../props/tilted-ring";
import { headband } from "../../starlight-idol/props/headband";
import type { Kit } from "../../types";
import { CREAM, GOLD, INK } from "./cloth";

const RING: TiltedRing = {
  head: "lumoth",
  brow: 66,
  nape: 71,
  tall: 4,
  thick: 0.5,
};
/** One small moth's wing, folded out from (0, 0) to the viewer's right. */
const wing = (k: Kit, name: string) =>
  k.form(
    "M0 1Q2 -13 13 -14.6Q20 -14 17.4 -7Q15.6 -3 10.4 -2.4Q13 0.4 9.4 3Q4 4.6 0 1Z",
    k.linear(
      name,
      [2, -13, 14, 2],
      [
        [0, "#fff6cc"],
        [0.5, GOLD.base],
        [1, GOLD.deep],
      ],
    ),
    line("M1.6 -0.4Q6 -8.6 14 -11.4M2.4 0Q7 -3.6 11 -4", GOLD.deep, 1.2, 0.85) +
      dot(13, -9.4, 1.9, 1.9, CREAM.base),
  );
/** A slim band of gold, a pair of little wings over the brow. */
export const wingTiara = (k: Kit, dir: RedesignView) => {
  const pair =
    wing(k, "wingr") +
    group(wing(k, "wingl"), "scale(-1 1)") +
    dot(0, 0.4, 4, 4, INK) +
    dot(0, 0.4, 2.8, 2.8, CREAM.base);
  return (
    headband(k, dir, RING, GOLD) +
    (dir === "left"
      ? onEdge(
          bandFrontEnd(RING),
          group(wing(k, "wingl"), "scale(-.42 1)") +
            group(wing(k, "wingr"), "scale(.72 1)") +
            dot(0, 0.4, 2.6, 4, INK) +
            dot(0, 0.4, 1.6, 2.8, CREAM.base),
        )
      : standingRound(dir, RING, dir === "up" ? [] : [{ art: pair, u: 0 }], 0))
  );
};
