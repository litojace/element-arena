import type { CharacterId } from "@arena/shared";
import type { CreaturePart } from "../creature-design";
import { carriedLayer } from "../art/creature-part-order";
import { redesignOf } from "../champion-redesign/registry";

/**
 * One side of the body in every view: a thing worn on a champion's left in
 * front is on its left from behind too, so it changes sides in the picture.
 * Redesigned champions only: today's drawings keep theirs.
 */

/** Seen from behind, so what is on one side in front is drawn on the other. */
export const turnedRound = (k: { id: CharacterId; back: boolean }) =>
  k.back && !!redesignOf(k.id);

/** A picture of the front turned round about the line `middle`. */
export const turnOver = (svg: string, middle = 100) =>
  `<g transform="matrix(-1 0 0 1 ${2 * middle} 0)">${svg}</g>`;

/**
 * The layer of a thing carried over the far shoulder in profile: put it under
 * all that is there, so the body, the near arm, a wing and a shell are in
 * front of it. (Champions whose own wings are no back layer take it on their
 * still back layer: creature-design.ts, skinPieceLayer.)
 */
export const FAR_SHOULDER = "wings" as const;
/**
 * The layer of what is slung on the back, in this view: for what is drawn
 * over the thing itself. (The thing, put under the torso, goes there by
 * itself: creature-design.ts, skinPieceLayer.)
 */
export function slungOn(k: {
  id: CharacterId;
  back: boolean;
  side: number;
}): CreaturePart {
  if (k.back) return "scarf";
  return k.side ? "body" : carriedLayer(k.id);
}
/**
 * The layer of a thing on a redesigned champion's far hip in profile, put
 * under the arm there: the paw hangs over it.
 */
export const FAR_HIP = "armL" as const;

/**
 * Where a band is knotted at one side of the head: `front` from the head's
 * middle in front, `behind` it in profile. Its ends fall the way of `s`.
 * Today's bands are knotted in the middle from behind.
 */
export function sideKnot(
  k: { id: CharacterId; back: boolean; side: number },
  x: number,
  { front, behind }: { front: number; behind: number },
) {
  if (k.side) return { x: x - k.side * behind, s: -k.side };
  if (!k.back) return { x: x + front, s: 1 };
  return turnedRound(k) ? { x: x - front, s: -1 } : { x, s: 1 };
}
