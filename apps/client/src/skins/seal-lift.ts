import { approach, eased } from "../animation/presence-fade";
import { wearerKey } from "./fx-wearer";
import type { FxContext } from "./skin-fx";

/** How long the seal takes to reach its strongest, and to go back (ms). */
export const SEAL_LIFT_MS = 300;

const LEVELS = new WeakMap<object, number>();

/**
 * How far a Void Knight's seal is lifted out of its slow pulse, 0 to 1: all
 * the way while one of its moments plays (`playing`), so it reads against the
 * scene behind it whenever that began. It ramps both ways, once a frame.
 * Held still (Reduce motion), it goes with its still scene's own fade.
 */
export function sealLift(ctx: FxContext, playing: boolean) {
  const wearer = wearerKey(ctx);
  if (ctx.held) {
    LEVELS.delete(wearer);
    return ctx.stillScene ?? 0;
  }
  const level = approach(
    LEVELS.get(wearer) ?? 0,
    playing,
    ctx.dt * 1000,
    SEAL_LIFT_MS,
    SEAL_LIFT_MS,
  );
  LEVELS.set(wearer, level);
  return eased(level);
}
