/**
 * Who turns on the spot for what it does, and back when it is done. Who tells,
 * explains or boasts side on turns to the front (`front`), with its eyes on
 * whom it talks to: side on, half of what its arms say is behind its body. Who
 * stands with its back to us turns side on (`faces`): from behind, its head
 * hides its paws.
 */
import type { Facing } from "../../../../animation/controller";
import { facingAt, gazeAt } from "../../comic-timing";
import type { ComicActor } from "../../comic-types";

/** A cue, by when it starts (none: as the panel opens) and is over. */
interface Told {
  at?: number;
  until?: number;
  front?: true;
  faces?: "left" | "right";
}
/** Turned to `facing` from one moment to another. */
interface Span {
  facing: Facing;
  from: number;
  to: number;
}
type Turned = Pick<ComicActor, "facing" | "turns" | "gaze" | "gazes">;

const facingOf = ({ front, faces }: Told): Facing | undefined =>
  front ? "down" : faces;

/** When it is turned, and which way: cues after one another are one. */
function spansOf(told: readonly Told[], where: string) {
  const spans: Span[] = [];
  told.forEach((cue, i) => {
    const { at = 0, until = Infinity } = cue,
      facing = facingOf(cue),
      before = told[i - 1],
      was = before && facingOf(before);
    if (facing && facing === was) spans[spans.length - 1]!.to = until;
    else if (was && (before.until ?? Infinity) > at)
      throw new Error(`acting: ${where} is still turned ${was} at ${at}`);
    else if (facing) spans.push({ facing, from: at, to: until });
  });
  return spans;
}

/** What it looks at as it turns: to the front, still whom it faced. */
function gazeTurned(was: ComicActor, { facing, from }: Span, where: string) {
  const stood = facingAt(was, from);
  if (facing !== "down") {
    if (stood !== "up")
      throw new Error(`acting: ${where} has no back to us at ${from}`);
    return undefined;
  }
  if (stood !== "left" && stood !== "right")
    throw new Error(`acting: ${where} isn't side on at ${from}`);
  return stood;
}

/** `actor`, turned on the spot for its cues that say so. */
export function turnedInPlace(
  actor: ComicActor,
  told: readonly Told[],
  where: string,
): ComicActor {
  return spansOf(told, where).reduce<ComicActor>((was, span) => {
    const { turns = [], gazes = [] } = was,
      { facing, from, to } = span,
      gaze = gazeTurned(was, span, where);
    if (turns.some(({ at }) => at > from && at < to))
      throw new Error(`acting: ${where} turns by itself after ${from}`);
    const back = to < Infinity,
      outside = ({ at }: { at: number }) => at < from || at >= to,
      turned: Turned = from
        ? {
            turns: [...turns, { at: from, facing }],
            gazes: [...gazes.filter(outside), { at: from, gaze }],
          }
        : { facing, gaze, turns, gazes: gazes.filter(outside) };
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
