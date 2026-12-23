/**
 * How a redesigned champion's arms take a Plaza pose. Its arms are short and
 * its head is wide, so a raised arm needs what the battle rig gives it: the
 * champion's own softer swing, a shoulder that slides out, and a second
 * drawing with the paw open (champion-redesign/rig-limbs.ts, used here as it
 * is there). Without them the paw stays behind the head for a whole wave.
 * A champion that isn't redesigned turns its arms by the pose, as before.
 */
import type { CharacterId } from "@arena/shared";
import { UPRIGHT_PROP_ARM } from "../animation/rig";
import type { Redesign } from "../champion-redesign/registry";
import {
  reachLimbs,
  swingLimbs,
  type RaisedArms,
} from "../champion-redesign/rig-limbs";
import type { EmotePose } from "./plaza-emote-moves";
import type { PlazaView } from "./plaza-view";

export type Arm = "armL" | "armR";
export const isArm = (part: string): part is Arm =>
  part === "armL" || part === "armR";

/** An arm as drawn this frame: its turn, its shoulder's slide (rig units),
 *  its length, and whether it shows its raised drawing. */
export interface ArmPose {
  x: number;
  rotation: number;
  scaleY: number;
  raised: boolean;
}

/** The prop paw's range, for a champion that holds one (as rig.ts `propArm`). */
export function plazaProp(id: CharacterId, redesign?: Redesign) {
  const prop: Redesign["propArm"] = redesign?.propArm ?? UPRIGHT_PROP_ARM[id];
  return (
    prop && {
      front: prop.front,
      swing: prop.swing,
      side: prop.side,
      sideSwing: prop.sideSwing ?? prop.swing,
    }
  );
}

export interface ArmsOf {
  view: PlazaView;
  redesign?: Redesign;
  /** Which arms have a raised drawing here. */
  drawn: RaisedArms;
  /** Its right paw holds something: that arm never reaches. */
  holds: boolean;
  /** Seen from behind with its arms drawn mirrored (REAR_ARMS_MIRRORED). */
  mirrored: boolean;
}

/** Both arms of `pose`. The pose keeps which are raised (`pose.raised`), so
 *  an arm that hovers where the drawings change over doesn't flicker. */
export function plazaArms(
  { view, redesign, drawn, holds, mirrored }: ArmsOf,
  pose: EmotePose,
): Record<Arm, ArmPose> {
  // The battle works a side view out facing right, then mirrors it; the
  // Plaza's side art faces left.
  const flip = view === "left" ? -1 : 1;
  const armL = { x: 0, rotation: pose.armL * flip, scaleY: 1, raised: false },
    armR = { x: 0, rotation: pose.armR * flip, scaleY: 1, raised: false };
  const arms = { armL, armR };
  if (redesign) {
    swingLimbs(redesign, arms, view, {
      casting: false,
      lean: -pose.tilt,
      fallen: 0,
    });
    pose.raised = reachLimbs(redesign, arms, view, pose.raised ?? NONE, {
      drawn,
      still: holds ? "armR" : undefined,
    });
    armL.raised = pose.raised.armL;
    armR.raised = pose.raised.armR;
  }
  if (flip < 0 !== mirrored)
    for (const arm of [armL, armR]) {
      arm.x = -arm.x;
      arm.rotation = -arm.rotation;
    }
  return arms;
}
const NONE: RaisedArms = { armL: false, armR: false };
