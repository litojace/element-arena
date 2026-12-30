/**
 * Where the crown of Voltkit's head is at this moment, for what lies on it: a
 * load on the skull goes wherever that goes, as it sinks with a breath, leans
 * or is squashed. (`onCrown` in on-crown.ts is the same place at rest, from the
 * feet: a head that sinks under it leaves air.) Numbers only, for scenes and
 * tests.
 */
import type { Facing } from "./on-crown";

/** Where a head's joint is, in rig units from its feet, and how far it leans,
 *  in radians: `figures.joint(id, "head")`. */
export interface HeadJoint {
  x: number;
  y: number;
  turn: number;
}
/** The crown over that joint in rig units, by how the head is turned: at rest
 *  just where `onCrown` has it. */
const OVER_JOINT = { straight: 25, aside: 31.8 } as const;
const isAside = (facing: Facing) => facing === "left" || facing === "right";

/** From its feet, in rig units, y down. `high`: how far the head is stretched
 *  upward, 1 as drawn. */
export function crownOf({ x, y, turn }: HeadJoint, facing: Facing, high = 1) {
  const over = OVER_JOINT[isAside(facing) ? "aside" : "straight"] * high;
  return { x: x + Math.sin(turn) * over, y: y - Math.cos(turn) * over };
}
