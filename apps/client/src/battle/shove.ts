import type { Vec } from "../../../../packages/shared/src/index";

/**
 * A push drawn as a shove: the server moves a pushed fighter in one tick, so
 * its positions jump by the push from one to the next. A shove is taken out
 * of the positions (so they never jump) and drawn apart, fast at first and
 * settling at the end, never back. Pushes add up: a second one while the
 * first still slides restarts nothing.
 *
 * Your own fighter draws its pushes with it (predicted-draw.ts). Drawing only:
 * the server, the hitboxes and auto-aim never read it.
 */

/** How long your own fighter's shove takes, whatever its length (ms). */
export const SHOVE_MS = 100;

/** Eased out: fast at first, settling at the end (0 → 1, never back). */
export function shoveEase(k: number) {
  const left = 1 - Math.min(1, Math.max(0, k));
  return 1 - left * left;
}

interface Shove {
  dx: number;
  dy: number;
  ms: number;
  /** The moment of the positions' timeline from which it shows. */
  from: number;
  /** When it was first drawn (the clock `drawn` gets, ms). */
  start?: number;
}

export class Shoves {
  /** The pushes still being drawn. */
  private going: Shove[] = [];
  /** Every push taken out of the positions so far. */
  private taken = { x: 0, y: 0 };
  /** The ones drawn in full, added back as they are. */
  private settled = { x: 0, y: 0 };

  /**
   * The positions from here on have moved by `dx`, `dy` in a push. It shows
   * once their timeline reaches `from`, and takes `ms`.
   */
  add(dx: number, dy: number, from: number, ms = SHOVE_MS) {
    this.going.push({ dx, dy, from, ms });
    this.taken.x += dx;
    this.taken.y += dy;
  }
  /** A position with the pushes so far taken out: hand it to `drawn` later. */
  without({ x, y }: Vec): Vec {
    return { x: x - this.taken.x, y: y - this.taken.y };
  }
  /**
   * A position `without` the pushes, with each of them as far on as it is
   * drawn: at `reached` on the positions' timeline, `clock` ms. A push that
   * is handed over late starts when it is first drawn, not part way.
   */
  drawn({ x, y }: Vec, reached: number, clock: number): Vec {
    x += this.settled.x;
    y += this.settled.y;
    for (let i = 0; i < this.going.length;) {
      const s = this.going[i];
      if (s.start === undefined && reached >= s.from) s.start = clock;
      const k = s.start === undefined ? 0 : shoveEase((clock - s.start) / s.ms);
      x += s.dx * k;
      y += s.dy * k;
      if (k < 1) i++;
      else {
        this.settled.x += s.dx;
        this.settled.y += s.dy;
        this.going.splice(i, 1);
      }
    }
    return { x, y };
  }
  clear() {
    this.going.length = 0;
    this.taken = { x: 0, y: 0 };
    this.settled = { x: 0, y: 0 };
  }
}
