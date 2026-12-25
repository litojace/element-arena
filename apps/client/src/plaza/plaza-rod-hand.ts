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
  plazaArms,
  plazaDesign,
  rodRaise,
  type LowArms,
} from "./plaza-arms";
import {
  knownCharacter,
  PLAZA_SPRITE_PX,
  PLAZA_SPRITE_TOP,
} from "./plaza-cosmetics";
import { restPose, type EmotePose } from "./plaza-emote-moves";
import { rigScale } from "./plaza-rig";

/** Lift the free paw of `pose` to the rod, if this champion does. */
export function holdRod(id: CharacterId, pose: EmotePose) {
  if (redesignOf(id)) pose.armL = rodRaise(id);
}

/** Where that paw is: how far out toward the water and up from the feet
 *  (Plaza px). Null for a champion that holds the rod the old way. `low`: the
 *  paws that hold a costume's thing up, which stay down with the rod too. */
export function rodHand(character: string, low?: LowArms) {
  const id = knownCharacter(character),
    redesign = id && plazaDesign(id);
  if (!id || !redesign) return null;
  const pose = restPose();
  holdRod(id, pose);
  const { armL } = plazaArms(
    {
      view: "down",
      redesign,
      drawn: { armL: risingArms(id, "down").includes("armL"), armR: false },
      holds: false,
      low,
      mirrored: false,
    },
    pose,
  );
  const paw = freePaw(id, redesign, armL);
  if (!paw) return null;
  // The art faces left, so its free paw is on that side.
  const { tx, ty } = rigScale(PLAZA_SPRITE_PX, PLAZA_SPRITE_TOP);
  return { x: -tx(paw.x), y: -ty(paw.y) };
}
