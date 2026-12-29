/** Where the one joint of each arm is on a figure's torso just now, in rig
 *  units from its foot. */
import { isAcross } from "./across";
import type { ArmPart, Point } from "./arms";
import type { Figures } from "./figures";
import { onTorso } from "./on-torso";
import type { Armed } from "./resting";
import { SHOULDERS } from "./skeleton";

export function shoulderOn(figures: Figures, id: Armed, arm: ArmPart): Point {
  const fromUs = isAcross(figures.facing(id)),
    own = SHOULDERS[fromUs ? "front" : arm === "armR" ? "near" : "far"];
  // (On the viewer's left the front's is the right one, mirrored.)
  const at = fromUs && arm === "armL" ? { x: 200 - own.x, y: own.y } : own;
  return onTorso(figures, id, at);
}
