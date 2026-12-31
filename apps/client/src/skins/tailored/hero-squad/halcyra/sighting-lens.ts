import { dot, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { standingRound } from "../../alma-mexicana/props/round-crown";
import type { TiltedRing } from "../../props/tilted-ring";
import { headband } from "../../starlight-idol/props/headband";
import { softGlow } from "../../starlight-idol/props/soft-glow";
import type { Kit } from "../../types";
import { BRASS, INK, STRAP } from "./cloth";

const RING: TiltedRing = {
  head: "halcyra",
  brow: 67,
  nape: 73,
  tall: 5.6,
  thick: 0.6,
};
/** A brass ring round a clear lens, on its hinge at (0, 0), turned up. */
const lens = (k: Kit) =>
  line("M0 2V-5", INK, 7) +
  line("M0 2V-5", BRASS.deep, 4) +
  softGlow(
    k,
    { at: [0, -13], r: 21, color: "#a8f4ff" },
    dot(0, -13, 11.8, 11.8, INK) +
      dot(0, -13, 10, 10, BRASS.base) +
      line("M-8 -16Q-5.6 -21.4 0 -21.8", BRASS.light, 1.6) +
      dot(0, -13, 7.8, 7.8, INK) +
      dot(
        0,
        -13,
        6.6,
        6.6,
        k.radial(
          "lens",
          [-1.6, -15, 9],
          [
            [0, "#ffffff"],
            [0.5, "#9beeff"],
            [1, "#3a9ed6"],
          ],
        ),
      ) +
      line("M-3.6 -13L0 -17M0.4 -10.4L3.4 -14", "#ffffff", 1.5, 0.95),
  ) +
  dot(0, 1.4, 4, 4, INK) +
  dot(0, 1.4, 2.6, 2.6, BRASS.light);
/** Over the wearer's left eye. */
const HINGE = {
  down: { u: 0.42, wide: 1 },
  left: { u: -0.42, wide: 0.72 },
} as const;
export const sightingBand = (k: Kit, dir: RedesignView) => {
  const band = headband(k, dir, RING, STRAP, (run) =>
    line(run(0.86), BRASS.base, 1.4),
  );
  if (dir === "up") return band;
  const { u, wide } = HINGE[dir];
  return (
    band +
    standingRound(
      dir,
      RING,
      [{ art: group(lens(k), `scale(${wide} 1)`), u }],
      16,
    )
  );
};
