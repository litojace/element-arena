import type { Ability } from "@arena/shared";
import type { Follow } from "../fx-kits";
import { INTERPOLATION } from "../networking/interpolation";
import type { Pt } from "../ultimate-fx/solids";

/**
 * Longest a run is still followed after it should be over, in seconds: an
 * opponent is drawn up to `INTERPOLATION.max` behind their cast.
 */
export const RUN_LATE = INTERPOLATION.max + 0.05;

/**
 * Follows whoever dashes until they have come to a stop, which the clock can't
 * tell: a slow frame can swallow the end of the run, and an opponent is drawn a
 * moment behind their cast. Called with each frame's time in seconds since the
 * cast; says where the run has got to and how long ago it ended (0 while it
 * goes on, `RUN_LATE` past its time at the latest).
 */
export function followRun(a: Ability, start: Pt, angle: number, at?: Follow) {
  const runs = a.range / Math.max(1, a.speed);
  let end: Pt = { ...start },
    before = 0,
    // Still for one frame: they may only be coming off a wall.
    paused: number | undefined,
    stopped: number | undefined;
  const now = (t: number): Pt => {
    // Out of sight, the run ends where they were last seen.
    if (at) return { ...(at() ?? end) };
    const gone = Math.min(a.range, t * a.speed);
    return {
      x: start.x + Math.cos(angle) * gone,
      y: start.y + Math.sin(angle) * gone,
    };
  };
  return (t: number) => {
    if (stopped === undefined) {
      const next = now(t),
        moved = Math.hypot(next.x - end.x, next.y - end.y),
        // Faster than anyone walks: still dashing.
        dashes = moved > 0.5 * a.speed * (t - before);
      if (t < runs || dashes) {
        end = next;
        paused = undefined;
      } else if (paused === undefined) {
        end = next;
        paused = t;
      } else stopped = paused;
      if (stopped === undefined && t >= runs + RUN_LATE) stopped = t;
    }
    before = t;
    return { end, after: stopped === undefined ? 0 : t - stopped };
  };
}
