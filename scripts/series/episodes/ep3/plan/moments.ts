/** When something happens in a shot that is seen and heard: the clips and the
 *  sound both read it here. In seconds of its shot. */

/** Shot 2b: tired feet up the stairs. When it comes in on each landing, from the
 *  lowest to the top one. */
export const LANDINGS_AT = [0, 0.9, 1.8] as const;
/** Each foot it puts down, heavy, a stair higher: seen and heard. */
export const STAIR_STEPS = [
  [0.12, 0.42, 0.72],
  [1.02, 1.33, 1.64],
  [1.94, 2.2],
] as const;
/** On the top landing it stops, and only then turns to the window. */
export const TURNS_TO_US = { from: 2.28, until: 2.5 } as const;
/** And lets its breath out there: once for long, once more; each time it first
 *  breathes in, from `in`. */
export const BREATHS = [
  { in: 2.46, from: 2.74, until: 3.3 },
  { in: 3.3, from: 3.42, until: 3.68 },
] as const;

/** Shot 36: in the dark the tail sets the box down, a soft tock. */
export const BOX_SET_DOWN = [0.1, 0.5] as const;
/** Shot 36: after "...Oops." the hat slips, and nothing else moves. */
export const HAT_SLIPS = [1.52, 1.86] as const;
/** Shot 29: the box comes to rest at Voltkit's side. */
export const BOX_LEFT_BEHIND = 0.4;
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
/** Shot 28: Coilemur is out of the picture by then. */
export const TROTS_UNTIL = 0.5;
/** Shot 30: the mug, let go of, meets the roof. */
export const MUG_CLINKS_AT = 6;
/** Shot 15: the bucket, the umbrella and the spoon meet the tail. */
export const CLINKS = { bucket: 0.42, umbrella: 0.86, spoon: 1.28 } as const;

/** Shot 35: when each light goes out: near us first, and the further the
 *  longer it takes. */
export const GOES_OUT = {
  ...{ cat: 0.16, ramen: 0.36, open: 0.52, lamps: 0.68, doors: 0.8 },
  rows: [0.94, 1.1, 1.3, 1.55, 1.86],
} as const;

/** Shot 43: KNOCK. KNOCK-KNOCK. */
export const KNOCKS = [0.5, 1.02, 1.22] as const;

/** Shot 39: the thick drop lets go of the pipe, and is heard and seen to
 *  land. */
export const THICK_DROP = { falls: 0.82, lands: 1.24 } as const;

/** Shot 48, from the far end of the city to us, a clack a row: when each comes
 *  back, the nearest first in the list. */
export const ROWS_COME_BACK = [1.08, 0.86, 0.62, 0.36, 0.1] as const;

/** Shot 51: what the tail let go of comes down. */
export const LANDINGS = {
  ...{ bucket: 0.92, umbrella: 1.2, spoon: 1.1, bell: 1.14 },
} as const;

/** Shot 56: the badge meets the tail's tip. */
export const BADGE_CLINKS_AT = 0.27;

/** Shot 60: the keys fly to the tail; a beat with nothing; the heap of ink
 *  comes after them, and its arms close round the pipe. */
export const KEYS_FLY = [0.42, 0.72] as const,
  HEAP_FOLLOWS = [0.92, 1.4] as const,
  HEAP_CLASPS = [1.34, 1.83] as const;
