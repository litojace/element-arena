/**
 * What a gesture does once it is there: its biggest moment holds a little,
 * then it eases to a softer pose, and the weight shifts once to each side.
 * Nobody stands stiff through a long line.
 */
import { ease } from "../../../animation/arm-bend";
import type { BodyAngles } from "./gestures";

/** How long the biggest moment holds, and how long it takes to ease, ms. */
const PEAK_MS = 420;
const EASE_MS = 760;
/** What is left of the body's angles then. */
export const BODY_LEFT = 0.6;
/** The weight shifts: first so long after it was there, then again. */
const SHIFT = { from: 1300, every: 1900, ms: 1250, times: 2 } as const;
/** How far of what it eased back a paw comes up again with a shift. */
const PAW_AGAIN = 0.6;

/** What a shift adds to the body, the other way the second time. */
export const SHIFTS: BodyAngles = {
  ahead: 1.6,
  aside: -2.4,
  cock: -4,
  nod: 1.6,
  ears: -0.35,
  tail: 4,
};

export interface Rest {
  /** Of the body's angles, 1 at its biggest. */
  body: number;
  /** How far the weight is over just now, -1 to 1. */
  shift: number;
  /** Of the way to its pose, for an arm that eases to `eases` of it. */
  arm: (eases: number) => number;
}

/** Eased, and still: what a still shows, and Reduce motion throughout. */
const AT_REST: Rest = { body: BODY_LEFT, shift: 0, arm: (eases) => eases };

/** At its biggest throughout: it holds on to something. */
export const STRAINING: Rest = { body: 1, shift: 0, arm: () => 1 };

/** How far over the weight is, `t` ms after a gesture was there. */
function shiftAt(t: number) {
  const beat = (t - SHIFT.from) / SHIFT.every,
    nth = Math.floor(beat),
    along = ((beat - nth) * SHIFT.every) / SHIFT.ms;
  if (beat < 0 || nth >= SHIFT.times || along >= 1) return 0;
  return Math.sin(along * Math.PI) ** 2 * (nth % 2 ? -1 : 1);
}

/** How long a tail swings on once it is where its gesture takes it, ms, and
 *  how far, of the way it went. */
const SWINGS = { ms: 560, by: 0.28 } as const;

/** What a tail's swing adds `since` it was there, of the way it went: past
 *  it, back a little short of it, and at rest. */
export function swingOn(since: number, slow: number) {
  const u = since / slow / SWINGS.ms;
  if (u <= 0 || u >= 1) return 0;
  return SWINGS.by * Math.sin(2 * Math.PI * u) * Math.sin(Math.PI * u);
}

/** Whether it has eased and no shift is under way: as its still has it. */
export const isCalm = (since: number, slow: number) =>
  since / slow >= PEAK_MS + EASE_MS && shiftAt(since / slow) === 0;

/** `since` it was there, ms (under 0: on its way), for one this `slow`. */
export function restAt(since: number, slow: number, still: boolean): Rest {
  if (still) return AT_REST;
  const t = since / slow,
    eased = ease((t - PEAK_MS) / EASE_MS),
    shift = shiftAt(t),
    back = eased * (1 - PAW_AGAIN * Math.abs(shift));
  return {
    body: 1 - (1 - BODY_LEFT) * eased,
    shift,
    arm: (eases) => 1 - (1 - eases) * back,
  };
}
