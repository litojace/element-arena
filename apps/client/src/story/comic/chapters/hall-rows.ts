/**
 * Where people stand in the Roots' hall (scenery/roots-frame.ts HALL;
 * backdrops/roots.ts has its floor's measures): four rows, each on one line,
 * in percent of the panel from its foot. The nearest is clear of all that
 * lies on the floor, the nest and the Long Root's tips too; the farthest is
 * just before the round wall.
 *
 * The eye is 52 up, a champion's height over the nearest row: everybody's
 * head is about level with it, so the farther the smaller. As tall as a
 * champion: 48 near, 40 mid, 33 back, 26 far. (A page seen closer shows all
 * of them bigger alike.)
 */
export const HALL_ROW = { near: 7, mid: 14, back: 21, far: 28 } as const;

/** How high the Twins hover over their row (ComicActor.floats): never on
 *  their curls, so their shadow lies under all of them. */
export const JUST_OFF = 1;
