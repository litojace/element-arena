import type { Foot, GaitSpec, Walker } from "./gait";
import type { Pt } from "./limb";

/**
 * How an animal holds itself, seen from the side, as distances from the way
 * it stands. An animal's stances are data (cat-poses.ts, corgi-poses.ts):
 * it eases from the one it is in into the next, and steps its feet to where
 * the next one stands, so nothing jumps and no foot slides.
 */
export interface Stance {
  hip: Pt;
  shoulder: Pt;
  head: Pt;
  /** The head, turned about its middle (radians, + nose down). */
  nod: number;
  /** Where the feet stand, from their places: far hind, far front, near
   *  hind, near front. */
  feet: [Pt, Pt, Pt, Pt];
  /** Each foot held off its place on the ground (y up is negative). */
  raised: [Pt, Pt, Pt, Pt];
  /** 1: off the ground with all four. */
  air: number;
  /** 1: the heel down, as a sitting animal's. */
  flat: number;
  lid: number;
  /** The mouth open with the tongue out; `gape`, wide, as in a yawn. */
  open: number;
  gape: number;
  /** The ears laid back. */
  back: number;
  /** 1: the near forepaw is in front of the face. */
  over: number;
  /** The tail, as its animal draws it. */
  tail: number[];
}

const NONE: [Pt, Pt, Pt, Pt] = [
  [0, 0],
  [0, 0],
  [0, 0],
  [0, 0],
];
/** A stance, from what differs from standing. */
export const stance = (tail: number[], o: Partial<Stance> = {}): Stance => ({
  hip: [0, 0],
  shoulder: [0, 0],
  head: [0, 0],
  nod: 0,
  feet: NONE,
  raised: NONE,
  air: 0,
  flat: 0,
  lid: 0,
  open: 0,
  gape: 0,
  back: 0,
  over: 0,
  tail,
  ...o,
});

const between = (a: number, b: number, k: number) => a + (b - a) * k;
const pt = (a: Pt, b: Pt, k: number): Pt => [
  between(a[0], b[0], k),
  between(a[1], b[1], k),
];
const four = (a: Stance["feet"], b: Stance["feet"], k: number) =>
  a.map((p, i) => pt(p, b[i], k)) as Stance["feet"];
/** `k` of the way from one stance to another. */
export function blend(a: Stance, b: Stance, k: number): Stance {
  if (k >= 1) return b;
  return {
    hip: pt(a.hip, b.hip, k),
    shoulder: pt(a.shoulder, b.shoulder, k),
    head: pt(a.head, b.head, k),
    nod: between(a.nod, b.nod, k),
    feet: b.feet,
    raised: four(a.raised, b.raised, k),
    air: between(a.air, b.air, k),
    flat: between(a.flat, b.flat, k),
    lid: between(a.lid, b.lid, k),
    open: between(a.open, b.open, k),
    gape: between(a.gape, b.gape, k),
    back: between(a.back, b.back, k),
    over: between(a.over, b.over, k),
    tail: b.tail.map((v, i) => between(a.tail[i], v, k)),
  };
}

/** The stance now: out of the one it was in when it began this. `since` is
 *  how long ago that was, `over` how long it takes (s). */
export function easeStance(
  held: WeakMap<Walker, { change: number; from: Stance; now: Stance }>,
  w: Walker,
  to: Stance,
  since: number,
  over = 0.38,
): Stance {
  const was = held.get(w);
  if (!was) {
    held.set(w, { change: w.changes, from: to, now: to });
    return to;
  }
  if (was.change !== w.changes) {
    was.change = w.changes;
    was.from = was.now;
  }
  const u = Math.min(1, since / over);
  return (was.now = blend(was.from, to, u * u * (3 - 2 * u)));
}

/** The walk, its feet's places moved to where a stance stands. */
export const standing = (spec: GaitSpec, s: Stance): GaitSpec =>
  s.feet === NONE
    ? spec
    : {
        ...spec,
        home: spec.home.map(([x, y], i) => [
          x + s.feet[i][0],
          y + s.feet[i][1],
        ]),
      };

/** Where foot `i` is drawn: on the ground, or held off it. */
export function footAt(f: Foot, home: Pt, s: Stance, i: number): Foot {
  const [dx, dy] = s.raised[i];
  return {
    ...f,
    x: between(f.x, home[0], s.air) + dx,
    y: between(f.y, home[1], s.air),
    up: f.up * (1 - s.air) - dy,
  };
}
