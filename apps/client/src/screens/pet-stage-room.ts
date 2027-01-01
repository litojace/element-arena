/**
 * How high a pet may go on the Shop's stage: a tall one (World Seed's tree,
 * Festival's parasol) springs up less than a short one, so its top never
 * meets the stage's edge (tests/visual/pet-stage-room.spec.ts).
 */
import type { PetPart } from "../pets/pet-paint";
import { isKept } from "../pet-redesign/moves/kept";

/** The art's ground line, in its units. */
const GROUND = 92;
/** Kept clear under the stage's edge, for a leaf or an ear that swings (art units). */
const CLEAR = 6;

/** Where a pet's drawing begins at rest, in art units (smaller is higher). */
export const artTop = (parts: readonly Pick<PetPart, "layer" | "y">[]) =>
  Math.min(GROUND, ...parts.filter((p) => !isKept(p.layer)).map((p) => p.y));

export interface StageRoom {
  /** The stage's top edge and the drawing's, in art units. */
  edge: number;
  top: number;
  /** How high it hovers now (art units). */
  hover: number;
}

/**
 * `lift` (art units over its hover) and `sy` with what they add to its height
 * eased into the room it has: all of it with room to spare, less and less near
 * the edge, never past it.
 */
export function withinStage(
  { edge, top, hover }: StageRoom,
  { lift, sy }: { lift: number; sy: number },
) {
  const tall = GROUND - top;
  const more = lift + (sy - 1) * tall;
  if (more <= 0) return { lift, sy };
  const room = Math.max(0, GROUND - hover - tall - edge - CLEAR);
  const share = (room * Math.tanh(more / Math.max(room, 1e-6))) / more;
  return { lift: lift * share, sy: 1 + (sy - 1) * share };
}
