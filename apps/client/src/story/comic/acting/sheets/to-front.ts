/**
 * Who tells, explains or boasts turns to the reader's side for it, where it
 * stands, with its eyes on whom it talks to, and back to them when it is
 * done: side on, half of what its arms say is behind its body.
 */
import { facingAt, gazeAt } from "../../comic-timing";
import type { ComicActor } from "../../comic-types";

/** A cue, by when it starts (none: as the panel opens) and is over. */
interface Told {
  at?: number;
  until?: number;
  front?: true;
}
type Turned = Pick<ComicActor, "facing" | "turns" | "gaze" | "gazes">;

/** From when to when it faces the front: cues after one another are one. */
function spansOf(told: readonly Told[], where: string) {
  const spans: { from: number; to: number }[] = [];
  told.forEach(({ at = 0, until = Infinity, front }, i) => {
    const before = told[i - 1];
    if (front && before?.front) spans[spans.length - 1]!.to = until;
    else if (front) spans.push({ from: at, to: until });
    else if (before?.front && (before.until ?? Infinity) > at)
      throw new Error(`acting: ${where} is still to the front at ${at}`);
  });
  return spans;
}

/** `actor` turned to the front for its cues that are told there. */
export function toTheFront(
  actor: ComicActor,
  told: readonly Told[],
  where: string,
): ComicActor {
  return spansOf(told, where).reduce<ComicActor>((was, { from, to }) => {
    const { turns = [], gazes = [] } = was,
      side = facingAt(was, from);
    if (side !== "left" && side !== "right")
      throw new Error(`acting: ${where} isn't side on at ${from}`);
    if (turns.some(({ at }) => at > from && at < to))
      throw new Error(`acting: ${where} turns by itself after ${from}`);
    const back = to < Infinity,
      outside = ({ at }: { at: number }) => at < from || at >= to,
      turned: Turned = from
        ? {
            turns: [...turns, { at: from, facing: "down" }],
            gazes: [...gazes.filter(outside), { at: from, gaze: side }],
          }
        : { facing: "down", gaze: side, turns, gazes: gazes.filter(outside) };
    return {
      ...was,
      ...turned,
      turns: [
        ...turned.turns!,
        ...(back ? [{ at: to, facing: facingAt(was, to) }] : []),
      ].sort((a, b) => a.at - b.at),
      gazes: [
        ...turned.gazes!,
        ...(back ? [{ at: to, gaze: gazeAt(was, to) }] : []),
      ].sort((a, b) => a.at - b.at),
    };
  }, actor);
}
