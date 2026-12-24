/**
 * What the player has read or heard since the game was opened, so a
 * stage's opening (openings.ts) is said once, not before every try: not
 * after its comic was read to the end, and not again once it was heard.
 * Kept in memory only: another day the lines are worth a tap or two again.
 */
import { STAGE_OPENINGS, type StageOpening } from "./openings";

const comicsRead = new Set<string>();
const heard = new Set<string>();

/** A comic closed: read to its end, or skipped. */
export function comicClosed(comicId: string, skipped: boolean) {
  if (!skipped) comicsRead.add(comicId);
}
export const openingHeard = (stageId: string) => void heard.add(stageId);

/** The opening to say before this stage, if there is one still to say. */
export function openingDue(
  stageId: string,
  openings: Readonly<Partial<Record<string, StageOpening>>> = STAGE_OPENINGS,
): StageOpening | undefined {
  const opening = openings[stageId];
  if (!opening || heard.has(stageId)) return undefined;
  return comicsRead.has(opening.standsFor) ? undefined : opening;
}

/** Forget all of it (tests). */
export function forgetOpenings() {
  comicsRead.clear();
  heard.clear();
}
