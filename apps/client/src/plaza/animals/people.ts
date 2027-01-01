import type { Person } from "./mind";
import type { Spot } from "./timetable";

/** Somebody as the scene has them. */
export interface Seen extends Spot {
  emoteT: number;
}
/** A jump this long in one frame is a new place, not a walk (px). */
const LEAP = 90;

/**
 * How fast everybody is walking, from where they are drawn from frame to
 * frame. (A body's own `sp` is a speed the server sends for some moves
 * only: somebody strolling by reads 0 there.)
 */
export function peopleWatcher() {
  const known = new WeakMap<Seen, Person>();
  return (bodies: readonly Seen[], dt: number): Person[] =>
    bodies.map((b) => {
      let p = known.get(b);
      if (!p) known.set(b, (p = { x: b.x, y: b.y, sp: 0, emoteT: 0 }));
      const far = Math.hypot(b.x - p.x, b.y - p.y);
      if (dt > 0) {
        const now = far > LEAP ? 0 : far / dt;
        p.sp += (now - p.sp) * (1 - Math.exp(-dt * 8));
      }
      p.x = b.x;
      p.y = b.y;
      p.emoteT = b.emoteT;
      return p;
    });
}
