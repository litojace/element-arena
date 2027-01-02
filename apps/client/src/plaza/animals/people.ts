import type { Person } from "./mind";
import type { Spot } from "./timetable";

/** Somebody as the scene has them. */
export interface Seen extends Spot {
  emoteT?: number;
}
/** A jump this long in one frame is a new place, not a walk (px). */
const LEAP = 90;
/** Less than this in a frame is standing still (px). */
const STEP = 0.15;

/**
 * How fast and which way everybody is walking, from where they are drawn from frame to
 * frame. (A body's own `sp` is a speed the server sends for some moves
 * only: somebody strolling by reads 0 there.)
 */
export function peopleWatcher() {
  const known = new WeakMap<Seen, Person>();
  return (bodies: readonly Seen[], dt: number): Person[] =>
    bodies.map((b) => {
      let p = known.get(b);
      if (!p)
        known.set(
          b,
          (p = { x: b.x, y: b.y, vx: 0, vy: 0, sp: 0, still: 0, emoteT: 0 }),
        );
      const far = Math.hypot(b.x - p.x, b.y - p.y);
      if (dt > 0) {
        const k = 1 - Math.exp(-dt * 8),
          leapt = far > LEAP;
        p.sp += ((leapt ? 0 : far / dt) - p.sp) * k;
        // Where to, sooner: who it is coming at has to get out of the way.
        const soon = 1 - Math.exp(-dt * 18);
        p.vx += ((leapt ? 0 : (b.x - p.x) / dt) - p.vx) * soon;
        p.vy += ((leapt ? 0 : (b.y - p.y) / dt) - p.vy) * soon;
      }
      p.still = far > STEP ? 0 : p.still + dt;
      p.x = b.x;
      p.y = b.y;
      p.emoteT = b.emoteT ?? 0;
      return p;
    });
}
