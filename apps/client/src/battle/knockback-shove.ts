import type { Vec } from "../../../../packages/shared/src/index";

/** A push shorter than this is drawn as it comes (world px). */
const SHOVE_MIN = 1;
/** Leeway past the designed push, for rounding and a wall's slide (px). */
const SHOVE_SLACK = 4;
/** The shove must go within 60° of the push (cos 60°). */
const SHOVE_ALIGN = 0.5;

/**
 * How far a hit moved your predicted fighter, to draw as a shove
 * (predicted-draw.ts), or undefined to draw the correction as it comes.
 *
 * `local` is your fighter after the snapshot's replay, `unpushed` the same
 * replay from where you would be without the push (expected-push.ts,
 * `withoutPush`), and `push` the hits' designed knockback. Their difference
 * is what the push did to the spot you are drawn at; anything else the
 * snapshot changed (a residual) stays in the steps. Only a push the hit's
 * ability gives, the way it gives it, is shoved: a blink, a respawn, a
 * dash or a teleport is never a hit's push, and keeps being drawn at once.
 */
export function knockbackShove(
  local: Vec,
  unpushed: Vec | undefined,
  push: Vec | undefined,
): Vec | undefined {
  if (!unpushed || !push) return undefined;
  const dx = local.x - unpushed.x,
    dy = local.y - unpushed.y;
  const length = Math.hypot(dx, dy),
    designed = Math.hypot(push.x, push.y);
  if (length < SHOVE_MIN || designed === 0) return undefined;
  if (length > designed + SHOVE_SLACK) return undefined;
  const align = (dx * push.x + dy * push.y) / (length * designed);
  if (align < SHOVE_ALIGN) return undefined;
  return { x: dx, y: dy };
}
