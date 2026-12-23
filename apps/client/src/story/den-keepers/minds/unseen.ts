/**
 * How long one is gone whole on its way (docs/den-keepers.md, "Who is in
 * front"): behind a fighter, or those at rest before it. It goes behind them
 * and comes out on the other side; out of sight for long it reads as gone.
 * Pure numbers.
 */
import { overlap } from "../rooms/fits";
import type { Box } from "../rooms/types";
import { shapesIn } from "../shapes";
import { BODY_SQUARE, holds, inDrawing, type Sight } from "../sight";
import type { Passing } from "./life";

/** With more than this of it hidden, only a hair of it shows, 0 to 1. */
const WHOLE = 0.85;
/**
 * Out of sight for longer than this it reads as gone, not as on its way, ms
 * (LEAD, 23 Dec: about three seconds).
 */
export const LOST_MS = 3000;
/** Points looked at across a body, and down it. */
const ACROSS = 10,
  DOWN = 8;
const POINTS = Array.from({ length: ACROSS * DOWN }, (_, i) => [
  ((i % ACROSS) + 0.5) / ACROSS,
  (Math.floor(i / ACROSS) + 0.5) / DOWN,
]).filter(([x, y]) => inDrawing([0, 0, 1, 1], x, y, BODY_SQUARE));

/** Two places this near are one to look at, units. */
const NEAR = 5;

/** Whether only a hair of the one in `box` shows. */
export function isGone(sight: Sight, box: Box, before: readonly Box[]) {
  const [x0, y0, x1, y1] = box,
    { at } = shapesIn(sight),
    under = sight.controls.filter((c) => overlap(c, box));
  // So many may show, and no more.
  let left = Math.ceil(POINTS.length * (1 - WHOLE));
  for (const [across, down] of POINTS) {
    const x = x0 + across * (x1 - x0),
      y = y0 + down * (y1 - y0);
    if (
      at(x, y) ||
      !holds(sight.view, x, y) ||
      under.some((c) => holds(c, x, y)) ||
      before.some((b) => inDrawing(b, x, y, BODY_SQUARE))
    )
      continue;
    if (--left <= 0) return false;
  }
  return true;
}

/**
 * Whether one is out of sight for too long at a stretch on a way, behind the
 * fighters, the screen's edge or a control, or `before` it at rest. Every way
 * it could take now is held against one of these: they share the floor.
 */
export function lookout(sight: Sight, before: readonly Box[]) {
  const known = new Map<string, boolean>();
  const gone = (box: Box) => {
    const key = `${Math.round(box[0] / NEAR)},${Math.round(box[1] / NEAR)}`;
    let is = known.get(key);
    if (is === undefined) known.set(key, (is = isGone(sight, box, before)));
    return is;
  };
  return (way: readonly Passing[]) => {
    let since: number | undefined;
    return way.some(({ after, box }) => {
      if (!gone(box)) since = undefined;
      else since ??= after;
      return since !== undefined && after - since > LOST_MS;
    });
  };
}
