/**
 * Whether one behind a fighter would look worn (docs/den-keepers.md,
 * "Between the fighters"): what shows of it is right over that fighter's
 * head, like a hat, or it seems to stand on it. Beside a head, a little of
 * it behind an ear or a wing, it is plainly someone behind. Pure numbers.
 */
import type { Box } from "./rooms/types";
import { shapesIn, type Shape } from "./shapes";
import { BODY_SQUARE, onceAStage } from "./sight";

/** Columns looked down, across the one behind. */
const COLUMNS = 14;
/** So much of a fighter, from its top, is its head: 0 to 1 of its height. */
const HEAD = 0.45;
/** Between someone's feet and the head under them, units. */
const GAP = 14;
/** A head comes before so much of its width at most, 0 to 1. */
const BEFORE_IT = 0.25;

/** Down each column of a small Keeper's box, where its drawing begins: 0 to 1. */
const BEGINS = Array.from({ length: COLUMNS }, (_, i) => {
  const across = Math.abs((2 * i + 1) / COLUMNS - 1) ** BODY_SQUARE;
  return (1 - (1 - across) ** (1 / BODY_SQUARE)) / 2;
});

/** Whether it is over the head of this one. */
function isHat({ box, topAt }: Shape, [x0, y0, x1, y1]: Box) {
  const headEnds = box[1] + (box[3] - box[1]) * HEAD;
  if (box[0] >= x1 || box[2] <= x0) return false;
  if (box[1] >= y1 + GAP || headEnds <= y0) return false;
  let over = 0;
  for (let i = 0; i < COLUMNS; i++) {
    const head = topAt(x0 + ((i + 0.5) * (x1 - x0)) / COLUMNS);
    if (head < headEnds && head < y1 + GAP && head > y0 + BEGINS[i] * (y1 - y0))
      over++;
  }
  return over > COLUMNS * BEFORE_IT;
}

export const looksWorn = onceAStage((sight, box) =>
  shapesIn(sight).each.some((shape) => isHat(shape, box)),
);
