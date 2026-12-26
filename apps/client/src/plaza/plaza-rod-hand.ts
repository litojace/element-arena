/**
 * The paw that holds the fishing rod. A 2.0 champion's paw rests at its hip,
 * under a head wide enough for the rod to cross its cheek: it lifts the paw
 * nearer the water and the rod starts in it. Today's champions hold the rod
 * where they always did (plaza-fishing.ts, ROD).
 */
import type { CharacterId } from "@arena/shared";
import { risingArms } from "../animation/assets";
import { redesignOf } from "../champion-redesign/registry";
import {
  freePaw,
  mirroredArm,
  otherPawHolds,
  plazaArms,
  plazaDesign,
  plazaProp,
  rodRaise,
  type Arm,
  type LowArms,
} from "./plaza-arms";
import {
  knownCharacter,
  PLAZA_SPRITE_PX,
  PLAZA_SPRITE_TOP,
} from "./plaza-cosmetics";
import { restPose, type EmotePose } from "./plaza-emote-moves";
import { rigScale } from "./plaza-rig";

/** Which paw is nearer the water for a fighter facing `face`: the free one, or
 *  the other for a robe that is never mirrored (plaza-one-way.ts). */
export const rodPaw = (rig: { oneWay: boolean }, face: number): Arm =>
  rig.oneWay && face > 0 ? "armR" : "armL";

/** Lift that paw of `pose` to the rod, if this champion does. One that holds
 *  something already stays down with it. */
export function holdRod(id: CharacterId, pose: EmotePose, paw: Arm) {
  const redesign = redesignOf(id);
  if (!redesign) return;
  if (paw === "armL") pose.armL = rodRaise(id);
  else if (!otherPawHolds({ id, prop: plazaProp(id, redesign) }))
    pose.armR = -rodRaise(id);
}

/** Where that paw is: how far out toward the water and up from the feet
 *  (Plaza px). Null for a champion that holds the rod the old way. `low`: the
 *  paws that hold a costume's thing up, which stay down with the rod too. */
export function rodHand(character: string, low?: LowArms, paw: Arm = "armL") {
  const id = knownCharacter(character),
    redesign = id && plazaDesign(id);
  if (!id || !redesign) return null;
  const pose = restPose();
  holdRod(id, pose, paw);
  const rising = risingArms(id, "down");
  const arms = plazaArms(
    {
      view: "down",
      redesign,
      drawn: { armL: rising.includes("armL"), armR: rising.includes("armR") },
      holds: !!plazaProp(id, redesign),
      low,
      mirrored: false,
    },
    pose,
  );
  const at = freePaw(
    id,
    redesign,
    paw === "armL" ? arms.armL : mirroredArm(arms.armR),
  );
  if (!at) return null;
  // The art faces left, so its free paw is on that side.
  const { tx, ty } = rigScale(PLAZA_SPRITE_PX, PLAZA_SPRITE_TOP);
  return { x: -tx(at.x), y: -ty(at.y) };
}
