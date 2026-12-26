import { dot, group } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { standingRound } from "../../alma-mexicana/props/round-crown";
import type { TiltedRing } from "../../props/tilted-ring";
import { headband } from "../../starlight-idol/props/headband";
import type { Kit } from "../../types";
import { BARK, INK } from "./cloth";
import { leaf, LEAVES } from "./leaf";

const RING: TiltedRing = {
  head: "pangrove",
  brow: 66,
  nape: 73,
  tall: 5,
  thick: 0.6,
};
/** Leaves laid along a twig, tip after tip, swept back from the brow. */
const LAID: Record<
  RedesignView,
  readonly (readonly [u: number, turn: number])[]
> = {
  down: [
    [0.72, -112],
    [-0.72, 112],
    [0.48, -110],
    [-0.48, 110],
    [0.22, -108],
    [-0.22, 108],
  ],
  left: [
    [0.7, -96],
    [0.42, -98],
    [0.12, -100],
    [-0.18, -102],
    [-0.46, -106],
  ],
  up: [
    [0.72, 100],
    [-0.72, -100],
    [0.44, 100],
    [-0.44, -100],
    [0.14, 100],
    [-0.14, -100],
  ],
};
const berry =
  dot(0, 0, 3.8, 3.8, INK) +
  dot(0, 0, 2.6, 2.6, "#e8553c") +
  dot(-0.8, -0.9, 0.8, 0.8, "#ffffff");
export const leafCrown = (k: Kit, dir: RedesignView) =>
  headband(k, dir, RING, BARK) +
  standingRound(
    dir,
    RING,
    LAID[dir].map(([u, turn], i) => ({
      art: group(leaf(17, 5.4, LEAVES[i % LEAVES.length]), `rotate(${turn})`),
      u,
    })),
    8,
  ) +
  standingRound(
    dir,
    RING,
    dir === "up"
      ? []
      : [{ art: group(berry, "translate(0 1)"), u: dir === "left" ? -0.6 : 0 }],
    0,
  );
