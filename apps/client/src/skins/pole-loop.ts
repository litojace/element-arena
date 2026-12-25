import type { Kit } from "./modern-designs";

const STUD = "#f3c15a";
/** Round the pole, seen from behind: it swells over it, in two folds. */
const BAND =
  "M-7 -3Q-4 -3.4 -3 -4.6Q0 -6 3 -4.6Q4 -3.4 7 -3L7 3.2Q4 3 3 2Q0 0.8 -3 2Q-4 3 -7 3.2Z";

/**
 * The loop of a costume's own cloth that a pole is worn in on a back
 * (legend-details.ts `poleOnBack`), a stud on each end: at a point of the
 * pole, turned with it (degrees from straight down).
 */
export const poleLoop = (
  k: Pick<Kit, "path" | "circle" | "line" | "ink">,
  [x, y]: readonly [number, number],
  turn: number,
  cloth: string,
) =>
  `<g data-loop="1" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)})">` +
  k.path(BAND, cloth, k.ink, 1.3) +
  k.line("M-2.6 -2.4Q0 -3.6 2.6 -2.4", "#ffffff", 0.9) +
  k.circle(-5, 0.1, 1.2, STUD, k.ink, 0.5) +
  k.circle(5, 0.1, 1.2, STUD, k.ink, 0.5) +
  "</g>";
