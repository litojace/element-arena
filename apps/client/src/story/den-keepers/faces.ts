/**
 * Which way one at a place looks (docs/den-keepers.md, "Between the
 * fighters"): a friend may hide a part of it, never its face. Pure numbers.
 */
import { BODIES } from "./rooms/bodies";
import { isSpread, overlap } from "./rooms/fits";
import type { Slot } from "./rooms/slots";
import type { Box } from "./rooms/types";
import { shapesIn } from "./shapes";
import { inDrawing, onceAStage, type Sight } from "./sight";
import type { BodyId } from "./who";

/** 1: as painted, to the right; -1: to the left. */
export type Way = 1 | -1;
const BOTH: readonly Way[] = [1, -1];
/** So much of a face is behind a fighter at most, 0 to 1. */
const FACE_HIDDEN = 0.15;
/** Spread on a wall, or out from behind a curtain, it looks at the viewer. */
const TO_THE_FRONT: Box = [0.2, 0.25, 0.8, 0.7];

/** A friend's part as a face meets it: its corners hardly rounded (sight.ts). */
const PART_SQUARE = 4;
/** Points looked at across a face, and as many down it. */
const LOOKS = 7;
const EACH = Array.from({ length: LOOKS }, (_, i) => (i + 0.5) / LOOKS);
/**
 * How much of a face is behind a friend, 0 to 1. For bodies a friend's part
 * is round (shapes.ts); for a face it is squarer, for a wing may fill the
 * corner the face is at.
 */
export const faceHidden = onceAStage((sight, [x0, y0, x1, y1]) => {
  const near = sight.fighters
    .flatMap(({ parts }) => parts)
    .filter((part) => overlap(part, [x0, y0, x1, y1]));
  if (!near.length) return 0;
  const hidden = EACH.flatMap((across) =>
    EACH.filter((down) =>
      near.some((part) =>
        inDrawing(
          part,
          x0 + across * (x1 - x0),
          y0 + down * (y1 - y0),
          PART_SQUARE,
        ),
      ),
    ),
  );
  return hidden.length / LOOKS ** 2;
});

/** Where the face of one drawn in `box` is as it looks `way`. */
export function faceIn(id: BodyId, spread: boolean, box: Box, way: Way): Box {
  const [x0, y0, x1, y1] = box,
    w = x1 - x0,
    h = y1 - y0,
    [l, t, r, b] = spread ? TO_THE_FRONT : BODIES[id].face,
    [from, to] = way > 0 ? [l, r] : [1 - r, 1 - l];
  return [x0 + from * w, y0 + t * h, x0 + to * w, y0 + b * h];
}

/** The same of one resting at a place. */
export const faceOf = (id: BodyId, { box, surface }: Slot, way: Way) =>
  faceIn(id, isSpread(surface), box, way);

/** The ways it may look at `slot` with its face in sight. */
export const waysToLook = (
  sight: Sight,
  id: BodyId,
  slot: Slot,
): readonly Way[] =>
  // Asked of hundreds of places at once, and most are nowhere near a friend.
  shapesIn(sight).each.some((friend) => overlap(friend.box, slot.box))
    ? BOTH.filter(
        (way) => faceHidden(sight, faceOf(id, slot, way)) <= FACE_HIDDEN,
      )
    : BOTH;
/** The only way it may look there; undefined: whichever it likes. */
export function mustLook(sight: Sight, id: BodyId, slot: Slot) {
  const ways = waysToLook(sight, id, slot);
  return ways.length === 1 ? ways[0] : undefined;
}
