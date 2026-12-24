/**
 * The way to a place round everything solid, for a body the room walks: the
 * shortest one by the walls' corners, however many it takes. (A bot in a
 * fight looks one corner ahead: `waypoint`, bot.ts.)
 */
import { blocked, type Vec } from "../../../../packages/shared/src/index.js";
import { cornersNow, roomAlong } from "../bot.js";

const apart = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

/** Where to walk to next on the way from `from` to `to`; none: no way there. */
export function wayRound(from: Vec, to: Vec): Vec | undefined {
  if (roomAlong(from, to)) return to;
  // From `to` back: each corner's way there, the nearest settled first.
  const open = new Map<Vec, { left: number }>();
  for (const c of cornersNow())
    if (!blocked(c.x, c.y)) open.set(c, { left: Infinity });
  let here = to,
    left = 0;
  let best: Vec | undefined,
    bestLeft = Infinity;
  for (;;) {
    if (here !== to && left + apart(from, here) < bestLeft)
      if (roomAlong(from, here)) {
        best = here;
        bestLeft = left + apart(from, here);
      }
    for (const [corner, way] of open) {
      const by = left + apart(corner, here);
      if (by < way.left && roomAlong(corner, here)) way.left = by;
    }
    const [next, way] = [...open].reduce<[Vec | undefined, { left: number }]>(
      (a, b) => (b[1].left < a[1].left ? b : a),
      [undefined, { left: bestLeft }],
    );
    // None left that could still be a shorter way.
    if (!next) return best;
    open.delete(next);
    here = next;
    left = way.left;
  }
}
