import { smoothstep } from "../animation/fade-curves";
import type { G } from "../fx-kits";
import type { Pt } from "../ultimate-fx/solids";
import { eachSlabNear, furthest, type Slab } from "./paving";

/** Something the track keeps until it has faded, and how it shows now. */
interface Kept {
  /** When it was last covered (s, by the track's clock). */
  left: number;
  /** Seconds since then. */
  age: number;
  alpha: number;
}
/** One slab that was covered, for as long as it shows. */
export interface Covered extends Kept {
  slab: Slab;
  /** How long it lay under what came over it (s). */
  under: number;
  /** 0 where it was only passed over, 1 where it lay under it long. */
  heavy: number;
  /** How far its middle was from what covered it, at the nearest: 0 along the
   * middle of the way, 1 at the edge of what was covered. */
  aside: number;
  /** 1 is all of it; less is the size of the piece that broke off. */
  fits: number;
}
/** A place it came by. */
export interface Step extends Pt, Kept {
  /** Tells it from its neighbours. */
  seed: number;
}
export interface TrackView {
  r: number;
  slabs: Iterable<Covered>;
  steps: Iterable<Step>;
  /** Low graphics or Reduce motion. */
  plain: boolean;
}
/** How a track is painted, all of it, into the marks' layer. */
export type TrackLook = (g: G, view: TrackView) => void;

/** How long a slab stays once it is left, and how long of that it fades (s). */
const LIFE = 3.4,
  GOES = 1.1;
/** How far out slabs may reach, as a share of the radius, and the smallest
 * piece of one that still counts, and the largest. */
const EDGE = 0.97,
  PIECE = { least: 0.4, most: 0.8 };
/** Under it this long, a slab is as broken as it gets (s). */
const LONG = { from: 0.65, to: 1.15 };
/** From one step to the next, as a share of the radius. */
const APART = 0.5;

/**
 * What something round that moves over the floor leaves behind it: one track,
 * as wide as it was, along the way it really went. Each slab of the floor is
 * in it once, however often it was crossed, so it never lies on itself.
 */
export class Track {
  private clock = 0;
  private covered = new Map<number, Covered>();
  private steps: Step[] = [];
  private lastCover = 0;
  private made = 0;

  constructor(
    readonly r: number,
    private readonly look: TrackLook,
  ) {}

  /** It stands on `at` now. */
  cover(at: Pt) {
    const { r, clock } = this,
      since = clock - this.lastCover;
    this.lastCover = clock;
    eachSlabNear(at, r, (slab) => {
      const out = Math.hypot(slab.middle.x - at.x, slab.middle.y - at.y),
        room = (r * EDGE - out) / slab.reach;
      if (room < PIECE.least) return;
      const fits =
          room >= 1 || furthest(slab.corners, at) <= r * EDGE
            ? 1
            : Math.min(PIECE.most, room),
        known = this.covered.get(slab.key);
      if (known) {
        known.left = clock;
        known.under += since;
        known.aside = Math.min(known.aside, out / r);
        known.fits = Math.max(known.fits, fits);
      } else
        this.covered.set(slab.key, {
          slab,
          ...{ left: clock, age: 0, alpha: 1 },
          ...{ under: 0, heavy: 0, aside: out / r, fits },
        });
    });
    this.stepOn(at);
  }
  private stepOn({ x, y }: Pt) {
    const last = this.steps[this.steps.length - 1];
    if (last) last.left = this.clock;
    if (last && Math.hypot(x - last.x, y - last.y) < this.r * APART) return;
    const seed = this.made++;
    this.steps.push({ x, y, seed, left: this.clock, age: 0, alpha: 1 });
  }

  /** Where it last stood, or came down: broken as if it had lain there long. */
  strike({ x, y }: Pt) {
    for (const c of this.covered.values())
      if (Math.hypot(c.slab.middle.x - x, c.slab.middle.y - y) < this.r * 0.8)
        c.under = Math.max(c.under, LONG.to);
  }

  /** Nothing of it shows any more, and nothing has covered the floor since. */
  get over() {
    return this.clock - this.lastCover >= LIFE;
  }

  /** Lets `dt` seconds pass, then paints it. */
  paint(g: G, dt: number, plain: boolean) {
    this.clock += dt;
    for (const [key, c] of this.covered) {
      this.grow(c);
      c.heavy = smoothstep(LONG.from, LONG.to, c.under);
      if (c.age >= LIFE) this.covered.delete(key);
    }
    for (const step of this.steps) this.grow(step);
    while (this.steps.length && this.steps[0].age >= LIFE) this.steps.shift();
    if (this.covered.size)
      this.look(g, {
        r: this.r,
        slabs: this.covered.values(),
        steps: this.steps,
        plain,
      });
  }
  private grow(kept: Kept) {
    kept.age = this.clock - kept.left;
    kept.alpha = 1 - smoothstep(LIFE - GOES, LIFE, kept.age);
  }
}
