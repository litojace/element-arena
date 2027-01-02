/**
 * How a Plaza fighter's feet and tail meet the ground, in whatever pose its
 * walk or its emote left it: as everywhere else (animation/on-ground.ts,
 * docs/figures-on-ground.md).
 */
import { FAR_SOLE, groundHolds, layTail, SOLES } from "../animation/on-ground";
import { HOVERING } from "../creature-design";
import type { EmotePose } from "./plaza-emote-moves";
import type { PlazaRig } from "./plaza-rig";

/** `pose` with its tail on the ground, and its far foot a little further:
 *  all of it, or the share of its jump it is down (`ground`). */
export function standOnGround(rig: PlazaRig, pose: EmotePose, ground = 1) {
  const { id, suffix, view } = rig,
    joint = rig.parts.find(({ part }) => part === "tail"),
    stands = ground * groundHolds(Math.max(0, -pose.y));
  if (view === "left" && !HOVERING.includes(id))
    pose.liftL += FAR_SOLE * stands;
  pose.tailUp = pose.tailAside = 0;
  if (!joint) return pose;
  // (Rig units from the body's middle: an art unit is half of one.)
  const x = (joint.jx - 100) / 2,
    y = (joint.jy - 130) / 2,
    tail = { x, y, rotation: pose.tail };
  // (Squashed about its feet, the line over its soles.)
  const floor = SOLES - pose.y / pose.sy;
  layTail(tail, {
    id,
    suffix,
    dir: view,
    floor,
    turn: pose.tilt,
    stands,
    seated: 0,
  });
  pose.tail = tail.rotation;
  pose.tailUp = y - tail.y;
  pose.tailAside = tail.x - x;
  return pose;
}
