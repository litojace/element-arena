import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { standingRound } from "../../alma-mexicana/props/round-crown";
import type { TiltedRing } from "../../props/tilted-ring";
import { headband } from "../../starlight-idol/props/headband";
import type { Kit } from "../../types";
import { DEEP } from "./cloth";

const RING: TiltedRing = {
  head: "glacelle",
  brow: 66,
  nape: 72,
  tall: 4.6,
  thick: 0.6,
};
/** One broad block of ice, its top cut to a low roof. */
const block = (k: Kit, name: string, tall: number) =>
  k.form(
    `M-8 1L-8.6 ${-tall * 0.62}L-1.4 ${-tall}L8.6 ${-tall * 0.7}L8 1Z`,
    k.linear(
      name,
      [-8, -tall, 8, 0],
      [
        [0, "#ffffff"],
        [0.5, "#c4ecff"],
        [1, "#74b2e6"],
      ],
    ),
    flat(`M-1.4 ${-tall}L-8.6 ${-tall * 0.62}L-8 1H-2.4Z`, "#ffffff", 0.55) +
      line(`M-1.4 ${-tall}L-2.4 1`, "#5f9bd2", 1, 0.7),
  );
const BLOCKS: Record<
  RedesignView,
  readonly (readonly [u: number, tall: number])[]
> = {
  down: [
    [-0.62, 11],
    [0.62, 11],
    [-0.32, 14],
    [0.32, 14],
    [0, 18],
  ],
  left: [
    [0.5, 11],
    [0.14, 11],
    [-0.24, 14],
    [-0.6, 18],
  ],
  up: [
    [-0.62, 11],
    [0.62, 11],
    [-0.32, 11],
    [0.32, 11],
    [0, 11],
  ],
};
/** A crown built of ice blocks, on a band of deep blue. */
export const iceCrown = (k: Kit, dir: RedesignView) =>
  standingRound(
    dir,
    RING,
    BLOCKS[dir].map(([u, tall], i) => ({ art: block(k, `ice${i}`, tall), u })),
    16,
  ) + headband(k, dir, RING, DEEP);
