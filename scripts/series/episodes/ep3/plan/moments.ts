/** When something happens in a shot that is seen and heard: the clips and the
 *  sound both read it here. In seconds of its shot. */

/** Shot 2b: tired feet up the stairs. When each landing's light comes on, from
 *  the lowest floor to the top, a stop for breath before the last one. */
export const LANDINGS_AT = [0.02, 0.42, 0.83, 1.25, 1.86] as const;
/** That stop: from when to when it stands still, on the last landing but one. */
export const CATCHES_BREATH = { from: 1.45, until: 1.68 } as const;

/** Both its feet on each landing, left then right: seen and heard. The right one
 *  comes when it is half across, and the last is taken at the same pace. */
export const STAIR_STEPS = LANDINGS_AT.map((at, k) => ({
  left: at,
  right: k === LANDINGS_AT.length - 1 ? at + 0.24 : at + 0.2,
}));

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
