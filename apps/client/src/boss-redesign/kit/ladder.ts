// The anger ladder: what a boss's temper sets in each chapter, and how it
// grows out of the chapter before as the boss roars into the next.
import { lerp } from "./color";

/** The faces a boss roars a chapter in with: the ones it keeps after. */
export type Roars<Look> = Record<number, Look>;
/**
 * The face it roars with into `phase`, over its attacks' own open mouth;
 * nothing once the roar is over.
 */
export const roaring = <Look>(
  faces: Roars<Look>,
  phase: number,
  roarAge: number,
  mouthOpen: boolean,
  lasts: number,
): Look | undefined =>
  mouthOpen && roarAge >= 0 && roarAge < lasts ? faces[phase] : undefined;

/**
 * Something the ladder sets, `turned` of the way from the last chapter's to
 * this one's. A chapter not on the ladder (the first, calm) has none of it.
 */
export const grown = <Rung>(
  ladder: Record<number, Rung>,
  phase: number,
  turned: number,
  of: (rung: Rung) => number,
) => {
  const at = (chapter: number) =>
    ladder[chapter] === undefined ? 0 : of(ladder[chapter]);
  return lerp(at(phase - 1), at(phase), turned);
};
