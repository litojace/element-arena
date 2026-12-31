/**
 * What the player has read or heard since the game was opened, so a
 * stage's opening (openings.ts) is said once, not before every try: not
 * after its comic was read to the end, and not again once it was heard.
 * Kept in memory only: another day the lines are worth a tap or two again.
 */
import type { CharacterId } from "@arena/shared";
import {
  STAGE_OPENINGS,
  TWIN_LINES,
  type OpeningLine,
  type OpeningScript,
  type StageOpening,
} from "./openings";

/** Rows by a stage's id, whichever stage the room names. */
type Rows<T> = Readonly<Partial<Record<string, T>>>;

const comicsRead = new Set<string>();
const heard = new Set<string>();

/** A comic closed: read to its end, or skipped. */
export function comicClosed(comicId: string, skipped: boolean) {
  if (!skipped) comicsRead.add(comicId);
}
export const openingHeard = (stageId: string) => void heard.add(stageId);

/**
 * What there still is to say before this stage: its opening, and its twin
 * line when the player's champion (`you`) is the one it is about.
 */
export function openingDue(
  stageId: string,
  you?: CharacterId,
): OpeningScript | undefined {
  if (heard.has(stageId)) return undefined;
  const { [stageId]: opening }: Rows<StageOpening> = STAGE_OPENINGS;
  const { [stageId]: twin }: Rows<OpeningLine> = TWIN_LINES;
  const due =
    opening && !comicsRead.has(opening.standsFor) ? opening : undefined;
  if (twin?.who !== you || !twin) return due;
  return due ? withTwin(due, twin) : { lines: [twin] };
}

/** An opening with the twin line at its end, or, where you answer its last
 *  line, just before that one: your reply still follows what it answers. */
function withTwin(due: OpeningScript, twin: OpeningLine): OpeningScript {
  if (!due.reply) return { ...due, lines: [...due.lines, twin] };
  const [first, ...rest] = [...due.lines.slice(0, -1), twin, due.lines.at(-1)!];
  return { ...due, lines: [first, ...rest] };
}

/** Forget all of it (tests). */
export function forgetOpenings() {
  comicsRead.clear();
  heard.clear();
}
