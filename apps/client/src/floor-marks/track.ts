import { smoothstep } from "../animation/fade-curves";
import type { G } from "../fx-kits";
import type { Pt } from "../ultimate-fx/solids";
import { eachSlabNear, furthest, type Slab } from "./paving";

/** One slab that was covered, for as long as it shows. */
export interface Covered {
  /** When it was last covered (s, by the track's clock). */
  left: number;
  /** Seconds since then. */
  age: number;
  alpha: number;
  slab: Slab;
  /** How long it lay under what came over it (s). */
  under: number;
  /** 0 where it was only passed over, 1 where it lay under it long. */
  heavy: number;
  /** How far its middle was from what covered it, at the nearest: 0 along the
   * middle of the way, 1 at the edge of what was covered. */
  aside: number;
  /** What it lies under now hides all of it: no need to paint it. */
  hidden: boolean;
  /** 1 is all of it; less is the size of the piece that broke off. */
  fits: number;
  /** Where that piece lies, from its slab: against those it broke off from. */
  dx: number;
  dy: number;
}
export interface TrackView {
  slabs: Iterable<Covered>;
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
  PIECE = { least: 0.4, most: 0.92 };
/** Whatever reaches no further than this (a share of the radius) is hidden
 * under what covers it, which is whole by then (s). */
const HIDES = { within: 0.87, after: 0.25 };
/** Under it this long, a slab is as broken as it gets (s). */
const LONG = { from: 0.65, to: 1.15 };

/**
 * What something round that moves over the floor leaves behind it: one track,
 * as wide as it was, along the way it really went. Each slab of the floor is
 * in it once, however often it was crossed, so it never lies on itself.
 */
export class Track {
  private clock = 0;
  private covered = new Map<number, Covered>();
  private lastCover = 0;
  private firstCover?: number;

  constructor(
    readonly r: number,
    private readonly look: TrackLook,
  ) {}

  /** It stands on `at` now. */
  cover(at: Pt) {
    const { r, clock } = this,
      since = clock - this.lastCover;
    this.lastCover = clock;
    const whole = clock - (this.firstCover ??= clock) >= HIDES.after;
    eachSlabNear(at, r, (slab) => {
      const out = Math.hypot(slab.middle.x - at.x, slab.middle.y - at.y),
        room = (r * EDGE - out) / slab.reach;
      if (room < PIECE.least) return;
      const fits =
          room >= 1 || furthest(slab.corners, at) <= r * EDGE
            ? 1
            : Math.min(PIECE.most, room),
        // As far toward its middle as it is smaller than its slab.
        pulled = (slab.reach * (1 - fits)) / Math.max(1, out),
        lies = {
          dx: (at.x - slab.middle.x) * pulled,
          dy: (at.y - slab.middle.y) * pulled,
        },
        hidden = whole && out + slab.reach < r * HIDES.within,
        known = this.covered.get(slab.key);
      if (known) {
        known.left = clock;
        known.under += since;
        known.hidden = hidden;
        known.aside = Math.min(known.aside, out / r);
        if (fits > known.fits) Object.assign(known, { fits, ...lies });
      } else
        this.covered.set(slab.key, {
          slab,
          ...{ left: clock, age: 0, alpha: 1 },
          ...{ under: 0, heavy: 0, aside: out / r, fits },
          hidden,
          ...lies,
        });
    });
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

  /** Lets `dt` seconds pass. */
  pass(dt: number) {
    this.clock += dt;
    for (const [key, c] of this.covered) {
      c.age = this.clock - c.left;
      // It has gone on.
      if (c.age > dt * 1.5) c.hidden = false;
      c.alpha = 1 - smoothstep(LIFE - GOES, LIFE, c.age);
      c.heavy = smoothstep(LONG.from, LONG.to, c.under);
      if (c.age >= LIFE) this.covered.delete(key);
    }
  }

  /** Paints it, with the `others` that lie on the floor in the same look. */
  paint(g: G, plain: boolean, others: readonly Track[] = []) {
    const all = [this, ...others].filter((t) => t.covered.size);
    if (!all.length) return;
    const slabs =
      all.length > 1
        ? onceEach(all.map((t) => t.covered.values()))
        : all[0].covered.values();
    this.look(g, { slabs, plain });
  }

  /** Whether `other` can be painted with it. */
  alike(other: Track) {
    return this.look === other.look;
  }
}

/**
 * The slabs of several tracks, with each whole one that more than one of them
 * went over only once: a phone would pay for every copy. It is as dark, as
 * near the middle, as worn and as hot as the most of them, each by how much of
 * it is left, so nothing jumps when the older one is gone.
 */
export function onceEach(
  tracks: readonly Iterable<Covered>[],
): Iterable<Covered> {
  const whole = new Map<number, Covered>(),
    pieces: Covered[] = [];
  for (const track of tracks)
    for (const c of track) {
      const same = whole.get(c.slab.key);
      if (c.fits < 1) pieces.push(c);
      else
        whole.set(
          c.slab.key,
          same
            ? {
                ...c,
                alpha: Math.max(c.alpha, same.alpha),
                aside:
                  1 -
                  Math.max(
                    c.alpha * (1 - c.aside),
                    same.alpha * (1 - same.aside),
                  ),
                heavy: Math.max(c.alpha * c.heavy, same.alpha * same.heavy),
                age: Math.min(c.age, same.age),
                hidden: c.hidden || same.hidden,
              }
            : c,
        );
    }
  return [...whole.values(), ...pieces];
}
