/** When something happens in a shot that is seen and heard: the clips and the
 *  sound both read it here. In seconds of its shot. */

import { BY_THE_TOWER } from "./climb";

/** Shot 1: its back hits the tail, its goggles click on it, and after it has
 *  pushed off it is back. */
export const STUCK = { thunk: 0.45, clicks: 0.74, back: 2.5 } as const;

/** Shot 3: the door bangs open, it leaps, and comes down. */
export const ARRIVES = { bangs: 0.06, leaps: 0.15, lands: 0.45 } as const;
/** Shot 3b: Voltkit blinks at the empty doorway, leans in, and sees somebody;
 *  who comes up step by step, hangs on the sill by its mitts, slides off, is
 *  gone, and comes back in one heave. */
const OVER_THE_SILL = {
  blinks: [0.45],
  ...{ leans: 0.6, sees: 1.82 },
  steps: [1.37, 1.72, 2.17, 2.67],
  // Both mitts over the sill; they slide off it again; nobody there.
  ...{ paws: [2.81, 2.93], slips: 3.82, gone: 4.62 },
  // Head and paw in one heave; the paw slaps first.
  ...{ heaves: 4.92, slaps: 5.09, seconds: 5.42 },
} as const;
/** (With the tower after it the doorway is empty for 1 s; the mitts slip, it
 *  sinks, and the picture is gone as it is.) */
const TO_THE_TOWER = {
  ...{ blinks: [0.35], leans: 0.45, sees: 1.42 },
  ...{ steps: [0.97, 1.32, 1.77, 2.27], paws: [2.41, 2.53] },
  ...{ slips: 3.3, gone: 3.84, heaves: 9, slaps: 9.17, seconds: 3.9 },
} as const;
export const COMES_UP = BY_THE_TOWER ? TO_THE_TOWER : OVER_THE_SILL;
/** Shot 4: each pull brings Pyranda so much further, in heights; the last mitt
 *  slips. */
export const PULLS = [
  { at: 0.12, long: 0.55, brings: 0.12 },
  { at: 0.98, long: 0.5, brings: 0.14 },
  { at: 1.62, long: 0.22, brings: 0.015 },
] as const;
/** The other shot 4: in the middle of a pull, one more that slips, and it lies. */
export const CRAWLS_ON = {
  pulls: [
    { at: -0.22, long: 0.55, brings: 0.3 },
    { at: 0.5, long: 0.2, brings: 0.04 },
  ],
  givesWay: [0.58, 0.9],
  bagLate: 0.14,
  seconds: 1.27,
} as const;
/** Its arms give way; and last of all the bag comes over the sill, and lies. */
export const GIVES_WAY = [1.84, 2.2] as const,
  BAG_COMES = { tips: 2.05, plops: 2.38 } as const;
/** Shot 6: with each "forty floors" it rocks back on its heels, and comes down
 *  on its whole feet. */
export const ROCKS = [
  { from: 0.32, lands: 1 },
  { from: 3, lands: 3.68 },
] as const;
/** Shot 8: both turn back to the stairs' door; Voltkit walks it round with its
 *  hip, one last bump, and it is shut; then it looks over to the other door. */
export const SHUTS = {
  turns: { voltkit: 0.25, pyranda: 0.36 },
  sits: [0.65, 1],
  pushes: [0.6, 1.45],
  ...{ bumps: 1.6, slams: 1.75, looks: 2.42, seconds: 2.8 },
} as const;
/** Shot 10: Mossloth's one step: the one foot, a rest, the other. */
export const MOSSLOTH_STEPS = {
  first: [1, 1.5],
  second: [1.95, 2.5],
} as const;
/** Shot 5: something drips, far below. */
export const DRIPS_AT = 3.42;

/** Shot 13: the bell, the door, and Coilemur's leap out of it. */
export const DOOR_OPENS = {
  ...{ bell: 0.2, crash: 0.3, opens: 0.8, leaps: 1, lands: 1.34 },
} as const;
/** Shot 15: small, larger, largest. When each begins to tremble on the shelf,
 *  leaves it, and meets the tail. */
export const TO_THE_TAIL = {
  spoon: { trembles: 0.3, leaves: 0.5, clinks: 0.76 },
  umbrella: { trembles: 0.92, leaves: 1.1, clinks: 1.38 },
  bucket: { trembles: 1.46, leaves: 1.68, clinks: 1.94 },
} as const;
/** Shot 16: it has understood, and swallows. */
export const SWALLOWS_AT = 1.2;
/** Shot 17: the tip begins to turn, and is as fast as it gets. */
export const TIP_TURNS = { from: 1.6, full: 2.9 } as const;

/** Shot 18a: its goggles tremble, and creep; each nail of the lid ticks as it
 *  comes out; the box moves. */
export const IRON_TELLS = {
  ...{ trembles: 0, creeps: 0.3, looks: 0.6, moves: 1 },
  nails: [0.4, 0.52, 0.62, 0.74],
} as const;
/** Shot 18: the bell leaves the wall and is on the tail; its
 *  heels slide; its feet leave the floor; THUNK. */
export const FIRST_PULL = {
  ...{ slides: 0.45, lifts: 1.1, thunk: 1.45 },
  bell: { leaves: 0.56, clinks: 0.78 },
} as const;
/** Shot 19: it pushes off, lets go at "GO!", and is back. */
export const PUSHES_OFF = { from: 0.42, until: 1.28, back: 1.42 } as const;

/** Shot 24: their eyes meet; Pyranda makes up its mind; both look at the
 *  stairs. */
export const SAYS_RUN = { looks: 0.3, dares: 0.9, turns: 1.1 } as const;
/** Shot 25: the box is back on its head; it pops off the tail. */
export const BOX_UP = 0.2,
  POPS_OFF = 0.27;
/** And its feet are on the roof, running. */
export const LANDS_RUNNING = 0.59;
/** Shot 26b: the tip begins to turn, the stripes run; its owner smiles. */
export const WINDS_IN = { turns: 0.15, runs: 0.3, smiles: 0.7 } as const;
/** Shot 27: on the tail again; the towel comes down; each rub with it; the first
 *  hop home. */
export const BACK_AGAIN = {
  ...{ thunk: 0.35, towel: 0.74, hops: 2.85 },
  rubs: [0.92, 1.3, 1.62, 1.94],
} as const;

/** Shot 2b: tired feet up the stairs. When it comes in on each landing, from the
 *  lowest to the top one. */
export const LANDINGS_AT = [0, 0.82, 1.64] as const;
/** Each foot it puts down, heavy, a stair higher: seen and heard. */
export const STAIR_STEPS = [
  [0.1, 0.37, 0.65],
  [0.92, 1.2, 1.48],
  [1.76, 2],
] as const;
/** On the top landing it stops, and only then turns to the window. */
export const TURNS_TO_US = { from: 2.06, until: 2.28 } as const;
/** And lets its breath out there, for long; it first breathes in, from `in`. */
export const BREATHS = [{ in: 2.24, from: 2.52, until: 3.1 }] as const;

/** Shot 36: in the dark the tail sets the box down, a soft tock. */
export const BOX_SET_DOWN = [0.1, 0.5] as const;
/** Shot 36: after "...Oops." the hat slips, and nothing else moves. */
export const HAT_SLIPS = [1.52, 1.86] as const;
/** Shot 30: on the hot coals, from foot to foot, so many hops a second. */
export const HOT_HOPS = { from: 0.36, pace: 1.7 } as const;
/** When it comes down from each of them, up to `until`. */
export function hotHopLands(until: number): number[] {
  const { from, pace } = HOT_HOPS,
    many = Math.floor((until - from) * pace);
  return Array.from({ length: many }, (_, i) => from + (i + 1) / pace);
}
/** Shot 30: its coals are out: Pyranda runs on to the stairs, out of the
 *  picture. */
export const RUNS_OFF = { from: 5.2, until: 5.8 } as const;
/** Shot 30: both feet against the tail, pop, and the towel stays in the air. */
export const POPS_OFF_AGAIN = { from: 5.86, pops: 6.02 } as const;

/** Shot 35: when each light goes out: near us first, and the further the
 *  longer it takes. */
export const GOES_OUT = {
  ...{ cat: 0.16, ramen: 0.36, open: 0.52, lamps: 0.68, doors: 0.8 },
  rows: [0.94, 1.1, 1.3, 1.55, 1.86],
} as const;

/** Shot 43: KNOCK. KNOCK-KNOCK. */
export const KNOCKS = [0.5, 1.02, 1.22] as const;

/** Shot 46: Voltkit's foot comes down, until it stops. */
export const FOOT_TAPS = [0.16, 0.5, 0.84, 1.18, 1.52, 1.86, 2.2] as const;

/** Shot 39: the thick drop lets go of the pipe, and is heard and seen to
 *  land. */
export const THICK_DROP = { falls: 0.82, lands: 1.24 } as const;

/** Shot 47b, from the far end of the city to us, a clack a row: when each comes
 *  back, the nearest first in the list; and the neon cat after them. */
export const ROWS_COME_BACK = [1.94, 1.72, 1.5] as const,
  CAT_COMES_BACK = 2.14;

/** Shot 49: its bubble pops; it counts in the air, twice. */
export const BUBBLE_POPS = 0.48,
  COUNTS = [2.62, 2.78] as const;

/** Shot 51: the tail shakes; what it let go of comes down, and Voltkit, on its
 *  seat. */
export const TAIL_SHAKES = 0.4,
  LANDINGS = {
    ...{ spoon: 0.74, umbrella: 0.96, bucket: 1.2, bell: 1.38 },
  } as const,
  PLOPS = 1.72;

/** Shot 55: its tail shoots up beside it, once its friends are behind glass. */
export const BOLT_UP = { from: 0.55, until: 0.8 } as const;

/** Shot 34: its paw has aimed at the wire for half a second; then the bolt is
 *  in the sign. */
export const BOLT_OFF = 0.8;

/** Shot 33: down from the last hop; the hat comes from behind its back; its
 *  elastic snaps; Voltkit looks up at it, and down again. */
export const A_HAT = {
  ...{ lands: 0.28, comes: 0.34, on: 0.9 },
  ...{ looksUp: 1.15, looksDown: 1.6 },
} as const;

/** Shot 56: the badge meets the tail's tip. */
export const BADGE_CLINKS_AT = 0.27;

/** Shot 59: the tip begins to turn. */
export const JOY_SPINS = 2.6;
/** Shot 59b, the keys from very near: they tremble, jingle, lift all at once,
 *  and pull their ring tight. */
export const KEYS = {
  tremble: 0.2,
  jingle: 0.4,
  lift: 0.6,
  tight: 0.9,
} as const;
/** Shot 60: the heap of ink is dragged along the floor; seven arms go round the
 *  pipe, three of them slowly, the rest in a hurry (the eighth has the keys);
 *  and all of it holds. */
export const HEAP_SLIDES = [2.3, 2.72] as const,
  ARMS_CLOSE = [2.5, 2.77, 3.04, 3.24, 3.32, 3.4, 3.48] as const,
  ONE_CLOSES = 0.24,
  ALL_HOLD = 3.6;
