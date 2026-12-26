// Where a boss stands in its end pictures, in their pixels.
import type { RaidBossId } from "../../packages/shared/src/raid-roster";

export const END_FLOOR: {
  shade: number;
  under: number;
  underBelly: number;
  hover: number;
  hovering: readonly RaidBossId[];
} = {
  /** How deep the shadow under it is, front to back. */
  shade: 110,
  /** How far behind its nearest foot the shadow's middle lies. */
  under: 30,
  /** The same for one flat on its belly, its front legs stretched before it. */
  underBelly: 66,
  /** How far over the floor one in the air ends. */
  hover: 34,
  hovering: ["storm-twins"],
};
