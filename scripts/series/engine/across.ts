/** Whether a figure is seen across its shoulders, from the front or from
 *  behind: an arm on each side, both under the torso. */
import type { Facing } from "../../../apps/client/src/animation/controller";

export const isAcross = (facing: Facing) =>
  facing === "down" || facing === "up";
