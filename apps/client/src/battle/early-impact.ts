import type Phaser from "phaser";
import type { Projectile } from "@arena/shared";
import { kit } from "../phaser-runtime";

/**
 * Your own shot's landing, played as the drawn shot reaches its mark, ahead
 * of the server's word (ImpactPrediction). Your shots are drawn a lead ahead
 * of the server, so one let go close by can land before it was ever drawn in
 * flight. Its flight is noted here, for the landing to know which way it came
 * and who threw it: Magnet Lash showed no magnet reeling in whoever it
 * caught, and splashes always went to the right.
 */
export function playEarlyImpact(
  scene: Phaser.Scene,
  shot: Projectile,
  reduced: boolean,
) {
  kit.noteFlight(scene, shot);
  kit.playImpact(scene, shot.ability, shot.x, shot.y, shot.color, reduced);
}
