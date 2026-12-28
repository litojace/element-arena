/**
 * What everyone casts on the Plaza by day, as the game draws it
 * (plaza/plaza-ground-marks.ts): plain black at PLAZA_SHADOW_ALPHA, flat on
 * the ground, never tinted; only its rim is eased here. (The Christmas and
 * New Year films' shadows are blue: theirs lie on snow at night.)
 */
import {
  BATTLE_GROUND_FLAT,
  PLAZA_SHADOW_ALPHA,
} from "../../../apps/client/src/ground";
import { clamp01, ellipse, type G } from "../christmas-reel/kit";
import type { Actor } from "../christmas-reel/cast";

/** How flat a round shadow lies on the ground, under the feet. */
const FLAT = BATTLE_GROUND_FLAT;
/** Where its rim starts to ease out (share of its radius). */
const RIM = 0.72;

/** Under a round thing standing at (x, foot); `strong` 1 on the ground, less
 *  the higher it is. */
export function roundShadow(
  g: G,
  x: number,
  foot: number,
  rx: number,
  strong = 1,
) {
  const a = PLAZA_SHADOW_ALPHA * strong;
  g.save();
  g.translate(x, foot);
  g.scale(1, FLAT);
  const f = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  f.addColorStop(0, `rgba(0,0,0,${a})`);
  f.addColorStop(RIM, `rgba(0,0,0,${a})`);
  f.addColorStop(1, "rgba(0,0,0,0)");
  ellipse(g, 0, 0, rx, rx, f);
  g.restore();
}
/** A champion's: it stays on the ground, smaller and fainter as they leave it. */
export function friendShadow(g: G, a: Actor) {
  const { size, flip } = a.at;
  const up = clamp01((-a.pose.y * size) / 100 / 70);
  const x = a.at.x + (flip ? -1 : 1) * a.pose.x * (size / 100);
  // The art's soles end a little above its foot line: the dark sits there.
  const soles = a.at.y - size * 0.024;
  roundShadow(g, x, soles, size * 0.27 * (1 - 0.3 * up), 1 - 0.45 * up);
}
