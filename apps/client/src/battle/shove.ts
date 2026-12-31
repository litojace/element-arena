import type { Vec } from "../../../../packages/shared/src/index";

/**
 * A push drawn as a shove: the server moves a pushed fighter in one tick, so
 * its positions jump by the push from one to the next. A shove is taken out
 * of the positions (so they never jump) and drawn apart, fast at first and
 * settling at the end, never back. Pushes add up: a second one while the
 * first still slides restarts nothing.
 *
 * Your own fighter draws its pushes with it (predicted-draw.ts), and so does
 * everyone else (networking/interpolation.ts). Drawing only: the server, the
 * hitboxes and auto-aim never read it.
 */

/** How long your own fighter's shove takes, whatever its length (ms). */
export const SHOVE_MS = 100;

/**
 * Anyone else's takes longer the further it goes: a small push is as quick
 * as your own, a big one has frames enough to be seen travelling.
 */
const SLIDE = { short: 60, long: 250, longMs: 175 };
export function slideMs(distance: number) {
  const k = (distance - SLIDE.short) / (SLIDE.long - SLIDE.short);
  return SHOVE_MS + (SLIDE.longMs - SHOVE_MS) * Math.min(1, Math.max(0, k));
}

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
  /** The moment of that timeline that ends it, slid out or not (`cut`). */
  until: number;
}

export class Shoves {
  /** The pushes still being drawn. */
  private going: Shove[] = [];
  /** Every push taken out of the positions so far. */
  private taken = { x: 0, y: 0 };
  /** The ones drawn in full, added back as they are. */
  private settled = { x: 0, y: 0 };
  /** What `drawn` last added, all told: for what rides on the fighter. */
  readonly slid = { x: 0, y: 0 };

  /**
   * The positions from here on have moved by `dx`, `dy` in a push. It shows
   * once their timeline reaches `from`, and takes `ms`.
   */
  add(dx: number, dy: number, from: number, ms = SHOVE_MS) {
    this.going.push({ dx, dy, from, ms, until: Infinity });
    this.taken.x += dx;
    this.taken.y += dy;
  }
  /**
   * The fighter is somewhere else from `at` on (a blink, a swap): the pushes
   * so far are over by then, and don't follow it there.
   */
  cut(at: number) {
    for (const s of this.going) s.until = Math.min(s.until, at);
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
    let dx = this.settled.x,
      dy = this.settled.y;
    for (let i = 0; i < this.going.length;) {
      const s = this.going[i];
      if (s.start === undefined && reached >= s.from) s.start = clock;
      const k =
        reached >= s.until
          ? 1
          : s.start === undefined
            ? 0
            : shoveEase((clock - s.start) / s.ms);
      dx += s.dx * k;
      dy += s.dy * k;
      if (k < 1) i++;
      else {
        this.settled.x += s.dx;
        this.settled.y += s.dy;
        this.going.splice(i, 1);
      }
    }
    this.slid.x = dx;
    this.slid.y = dy;
    return { x: x + dx, y: y + dy };
  }
  /** What `slid` will read once every push so far is drawn in full. */
  get due(): Vec {
    return { ...this.taken };
  }
  /** Some push isn't drawn in full yet, or hasn't begun. */
  get pending() {
    return this.going.length > 0;
  }
  /** A push is being drawn now: it neither walks its feet nor turns round. */
  get sliding() {
    return this.going.some((s) => s.start !== undefined);
  }
  clear() {
    this.going.length = 0;
    this.taken = { x: 0, y: 0 };
    this.settled = { x: 0, y: 0 };
    this.slid.x = this.slid.y = 0;
  }
}
