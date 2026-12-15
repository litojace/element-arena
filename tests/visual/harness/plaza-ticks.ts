import type { PlazaWorld } from "../../../apps/server/src/plaza";
import { PLAZA } from "../../../packages/shared/src/plaza";

type PlazaEvents = ReturnType<PlazaWorld["step"]>;

/** How far back a late tick is caught up (ms); past that, one step. */
export const PLAZA_CATCH_UP_MS = 10_000;

/**
 * The harness's server clock: step `world` to `now` (ms) in the server's own
 * ticks, through all the time since the last call.
 *
 * The game server runs in its own process and ticks every 50 ms whatever a
 * browser is doing. The harness's server shares the page's thread, so a page
 * drawing a frame every second or two (CI's software renderer, or a CPU
 * throttle) holds its ticks back too. PlazaWorld.step moves players through
 * at most a second in one step (a busy server's limit), so one tick 2 s late
 * dropped a second of a walk the browser had already shown, and the browser
 * was pulled back after the server's copy: the dock walk ended on the bank,
 * or swung back off the dock's end (#941, 5 Dec). Calling step once per
 * missed tick plays that time as the real server would have.
 *
 * Past PLAZA_CATCH_UP_MS (a clock a test moved on), one step, as before.
 */
export function plazaTicker(
  world: PlazaWorld,
  fire: (e: PlazaEvents[number]) => void,
) {
  const tick = 1000 / PLAZA.tick;
  let steppedTo: number | null = null;
  return (now: number) => {
    if (steppedTo !== null && now - steppedTo <= PLAZA_CATCH_UP_MS)
      for (let at = steppedTo + tick; at < now; at += tick)
        for (const e of world.step(1 / PLAZA.tick, at)) fire(e);
    for (const e of world.step(1 / PLAZA.tick, now)) fire(e);
    steppedTo = now;
  };
}
