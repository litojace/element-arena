/**
 * Where the fliers may go (docs/den-keepers.md, "Who can be where"): in the
 * open air all the way, on the screen and well away from every control; and
 * where one hovers when it calls on a friend. Pure numbers.
 */
import type { RaidBossId } from "../../../../../../packages/shared/src/raid-roster";
import { legOf, type Leg, type Point } from "../moves/paths";
import { arc } from "../moves/ride";
import { bodyBox, overlap } from "../rooms/fits";
import type { Slot } from "../rooms/slots";
import type { Box } from "../rooms/types";
import {
  behindFighters,
  grown,
  openAir,
  WELL_SEEN,
  type Sight,
} from "../sight";

/** Between two looks along a flight, units. */
const FLIGHT_STEP = 12;
/** The arcs a flier may take, the nicest first (moves/ride.ts). */
const BOWS = [1, 0, -1, -3] as const;
type Place = Pick<Slot, "x" | "y" | "box">;

const moved = ([x0, y0, x1, y1]: Box, dx: number, dy: number): Box => [
  x0 + dx,
  y0 + dy,
  x1 + dx,
  y1 + dy,
];

/** The arc that keeps a flier in the open air all the way, if one does. */
export function flightTo(
  sight: Sight,
  to: Place,
  from?: Place,
): number | undefined {
  if (!openAir(sight, to.box)) return undefined;
  // Whoever isn't in it already may get back to it.
  if (!from || !openAir(sight, from.box)) return BOWS[0];
  return BOWS.find((bow) =>
    arc([from.x, from.y], [to.x, to.y], FLIGHT_STEP, bow).every(
      ({ at: [x, y] }) =>
        openAir(sight, moved(from.box, x - from.x, y - from.y)),
    ),
  );
}

/** A flier's call on a friend: up to it, and back where it came from. */
export interface Call {
  id: RaidBossId;
  there: Leg;
  back: Leg;
}
/** How far two pictures reach into each other when they meet. */
const CLOSE = 14;

/** `friend` and `others`: what they take up. */
export function callOn(
  sight: Sight,
  id: RaidBossId,
  from: Slot,
  friend: Box,
  others: readonly Box[],
): Call | undefined {
  const [x0, y0, x1, y1] = friend,
    w = from.box[2] - from.box[0],
    h = from.box[3] - from.box[1],
    // Beside its head, or right over it.
    beside = y0 + (y1 - y0) * 0.3 + h / 2;
  const spots: Point[] = [
    [x0 - w / 2 + CLOSE, beside],
    [x1 + w / 2 - CLOSE, beside],
    [(x0 + x1) / 2, y0 + CLOSE / 2],
  ];
  const far = ([x, y]: Point) => Math.hypot(x - from.x, y - from.y);
  for (const to of spots.sort((a, b) => far(a) - far(b))) {
    const box = bodyBox(id, from.surface, to[0], to[1]);
    if (
      behindFighters(sight, box) > WELL_SEEN ||
      others.some((o) => overlap(grown(o, -CLOSE), box))
    )
      continue;
    const bow = flightTo(sight, { x: to[0], y: to[1], box }, from);
    if (bow === undefined) continue;
    const here: Point = [from.x, from.y];
    return {
      id,
      there: { ...legOf(id, "fly", here, to), bow },
      back: { ...legOf(id, "fly", to, here), bow },
    };
  }
  return undefined;
}
