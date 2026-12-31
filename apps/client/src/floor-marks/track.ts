import { smoothstep } from "../animation/fade-curves";
import type { G } from "../fx-kits";
import type { Pt } from "../ultimate-fx/solids";
import { furthest, slabsNear, type Slab } from "./paving";

/** One slab that was covered, for as long as it shows. */
export interface Covered {
  slab: Slab;
  /** When it was last covered (s, by the track's clock). */
  left: number;
  /** How long it lay under what came over it (s). */
  under: number;
  /** How far its middle was from what covered it, at the nearest (0 to 1 of
   * the radius). */
  aside: number;
  /** How much of its size was covered: under 1, only a piece broke off. */
  fits: number;
}
/** One slab as its look paints it, this frame. */
export interface CoveredView {
  slab: Slab;
  /** Seconds since what covered it moved on. */
  age: number;
  /** 0 where it was only passed over, 1 where it lay under it long. */
  heavy: number;
  /** 0 along the middle of the way, 1 at the edge of what was covered. */
  aside: number;
  /** 1 is all of it; less is the size of the piece that broke off. */
  fits: number;
  alpha: number;
}
/** A place it came by, and the way it was going there. */
export interface Step extends Pt {
  /** Which way it went on from here (radians). */
  way: number;
  /** Tells it from its neighbours. */
  seed: number;
  left: number;
}
export interface StepView extends Step {
  age: number;
  alpha: number;
}
export interface TrackView {
  r: number;
  slabs: CoveredView[];
  steps: StepView[];
  /** Low graphics or Reduce motion. */
  plain: boolean;
}
/** How a track is painted, all of it, into the marks' layer. */
export type TrackLook = (g: G, view: TrackView) => void;

/** How long a slab stays once it is left, and how long of that it fades (s). */
const LIFE = 3.4,
  GOES = 1.1;
/** How far out slabs may reach, as a share of the radius, and the smallest
 * piece of one that still counts. */
const EDGE = 0.97,
  PIECE = 0.4;
/** Under it this long, a slab is as broken as it gets (s). */
const LONG = { from: 0.65, to: 1.15 };
/** From one step to the next, as a share of the radius. */
const APART = 0.3;

/**
 * What something round that moves over the floor leaves behind it: one track,
 * as wide as it was, along the way it really went. Each slab of the floor is
 * in it once, however often it was crossed, so it never lies on itself.
 */
export class Track {
  private clock = 0;
  private covered = new Map<string, Covered>();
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
    for (const slab of slabsNear(at, r)) {
      const out = Math.hypot(slab.middle.x - at.x, slab.middle.y - at.y),
        aside = out / r,
        fits =
          furthest(slab.corners, at) <= r * EDGE
            ? 1
            : Math.min(
                0.8,
                (r * EDGE - out) / furthest(slab.corners, slab.middle),
              );
      if (fits < PIECE) continue;
      const known = this.covered.get(slab.key);
      if (known) {
        known.left = clock;
        known.under += since;
        known.aside = Math.min(known.aside, aside);
        known.fits = Math.max(known.fits, fits);
      } else
        this.covered.set(slab.key, {
          slab,
          left: clock,
          under: 0,
          aside,
          fits,
        });
    }
    this.stepOn(at);
  }
  private stepOn({ x, y }: Pt) {
    const last = this.steps[this.steps.length - 1],
      on = last && Math.hypot(x - last.x, y - last.y);
    if (last) last.left = this.clock;
    if (last && on < this.r * APART) return;
    const way = last ? Math.atan2(y - last.y, x - last.x) : 0;
    // The first went the way of the second; there was none before it.
    if (this.steps.length === 1) last.way = way;
    this.steps.push({ x, y, way, seed: this.made++, left: this.clock });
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
    const shown = <T extends { left: number }>(thing: T) => {
      const age = this.clock - thing.left;
      return { ...thing, age, alpha: 1 - smoothstep(LIFE - GOES, LIFE, age) };
    };
    for (const [key, { left }] of this.covered)
      if (this.clock - left >= LIFE) this.covered.delete(key);
    this.steps = this.steps.filter(({ left }) => this.clock - left < LIFE);
    if (!this.covered.size) return;
    this.look(g, {
      r: this.r,
      slabs: [...this.covered.values()].map((c) => ({
        ...shown(c),
        heavy: smoothstep(LONG.from, LONG.to, c.under),
      })),
      steps: this.steps.map(shown),
      plain,
    });
  }
}
