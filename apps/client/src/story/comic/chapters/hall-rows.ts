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

/** Which side of `x` somebody at `at` is on: -1 left, 1 right, 0 just before it. */
const sideOf = (x: number, at: number) =>
  Math.abs(at - x) <= 3 ? 0 : Math.sign(at - x);

/**
 * How one on a farther row watches somebody at `at` on a nearer one. The one
 * watched stands between it and us, no more than some 30 degrees off the way
 * to us: it is seen from the front, its eyes down and to that side. (From
 * the side it would look along its own row, past the one it watches.)
 */
export const watchesNearer = (x: number, at: number) => {
  const side = sideOf(x, at);
  return {
    facing: "down",
    gaze: side < 0 ? "down-left" : side > 0 ? "down-right" : "down",
  } as const;
};

/** Its head bent to that side as well, degrees (ComicActor.headLean): at a
 *  phone's size this shows where it looks more than its eyes do. */
export const bentTo = (x: number, at: number) => sideOf(x, at) * 7;

/** The same of one drawn small, on a page where it is the far row's whole
 *  part: its eyes go as far as they can, and its head with them. */
export const allEyesOn = (x: number, at: number) => {
  const { facing, gaze } = watchesNearer(x, at);
  return {
    facing,
    gaze: gaze === "down" ? gaze : (`far-${gaze}` as const),
    headLean: sideOf(x, at) * 12,
  } as const;
};
