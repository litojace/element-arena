import type Phaser from "phaser";
import type { Ability, GameEvent, Projectile } from "@arena/shared";
import { kit } from "../phaser-runtime";

/**
 * A shot's landing asks which way it flew and who threw it (Magnet Lash reels
 * its magnet in, ink splashes on the way it went). A shot let go close by can
 * land before it was ever drawn in flight, so whoever plays a landing sees to
 * it that its flight is known: the magnet was missing, and every splash went
 * to the right.
 */

/**
 * Your own shot's landing, played as the drawn shot reaches its mark, ahead
 * of the server's word (ImpactPrediction). Your shots are drawn a lead ahead
 * of the server, which can be all the way there.
 */
export function playEarlyLanding(
  scene: Phaser.Scene,
  shot: Projectile,
  reduced: boolean,
) {
  kit.noteFlight(scene, shot);
  kit.playImpact(scene, shot.ability, shot.x, shot.y, shot.color, reduced);
}

/**
 * A landing the server tells of. One that hits in the very step it was let go
 * is in no snapshot, so nobody has seen it fly.
 */
export function playToldLanding(
  scene: Phaser.Scene,
  ability: Ability,
  { x, y, owner, color }: Pick<GameEvent, "x" | "y" | "owner" | "color">,
  reduced: boolean,
) {
  if (owner) kit.noteUnseenFlight(scene, ability.id, owner, { x, y });
  kit.playImpact(scene, ability, x, y, color, reduced);
}
