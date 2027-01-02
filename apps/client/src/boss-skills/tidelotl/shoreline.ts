// The water's edge as it closes in on the court from all sides: one uneven
// shore with round corners, in stretches laid end to end.
import { TAU } from "../kit/motion";

/** One stretch of the shore: its middle, which way it runs, how long it is. */
export interface Stretch {
  x: number;
  y: number;
  turn: number;
  long: number;
}
/** How far the water runs ahead of the line here and there (px). */
const TONGUES = 26;
/** How square it is: 2 an oval, more and more like the court. */
const SQUARE = 5;
const STEPS = 360;

/**
 * The shore in `count` stretches, clockwise. `halfWide` and `halfTall` are the
 * dry floor's: water is never shown short of that box, only ahead of it.
 */
export function shoreline(
  halfWide: number,
  halfTall: number,
  count: number,
): Stretch[] {
  const round = (v: number) => Math.sign(v) * Math.abs(v) ** (2 / SQUARE),
    at = (i: number) => {
      const a = (i / STEPS) * TAU,
        ahead =
          TONGUES *
          (0.5 + 0.3 * Math.sin(a * 5 + 1) + 0.2 * Math.sin(a * 9 + 4)) *
          Math.min(1, halfTall / 300);
      return {
        x: 800 + round(Math.cos(a)) * (halfWide - ahead),
        y: 450 + round(Math.sin(a)) * (halfTall - ahead),
      };
    };
  const line = Array.from({ length: STEPS + 1 }, (_, i) => at(i)),
    run = [0];
  for (let i = 1; i <= STEPS; i++)
    run.push(
      run[i - 1] +
        Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y),
    );
  // Ends a stretch's length apart along it, whatever the curve does.
  const ends: { x: number; y: number }[] = [];
  for (let k = 0, i = 1; k <= count; k++) {
    const d = (k / count) * run[STEPS];
    while (i < STEPS && run[i] < d) i++;
    const p = (d - run[i - 1]) / (run[i] - run[i - 1] || 1),
      [from, to] = [line[i - 1], line[i]];
    ends.push({
      x: from.x + (to.x - from.x) * p,
      y: from.y + (to.y - from.y) * p,
    });
  }
  return ends.slice(1).map((to, k) => {
    const from = ends[k];
    return {
      x: (from.x + to.x) / 2,
      y: (from.y + to.y) / 2,
      turn: Math.atan2(to.y - from.y, to.x - from.x),
      long: Math.hypot(to.x - from.x, to.y - from.y),
    };
  });
}
