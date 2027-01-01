/**
 * A head turns behind shut eyes (story-comics.md, "Acting"): who acts shuts
 * them just before its panel turns it, and opens them on its new side.
 */
import type { ComicActor } from "../comic-types";

const CLOSE_MS = 70;
const OPEN_MS = 100;
/** A change of face this long before a turn has the eyes shut as it comes. */
export const FACE_BEFORE_TURN_MS = CLOSE_MS;
/** Nearer than this to a turn's blink, a change of face would be a second. */
export const SAME_BLINK_MS = 600;

/** When its eyes start to shut for a turn: only for one that turns it. */
export function turnBlinks({ facing = "down", turns = [] }: ComicActor) {
  let was = facing;
  return turns.flatMap((turn) => {
    const turned = turn.facing !== was;
    was = turn.facing;
    return turned && turn.at > 0 ? [turn.at - CLOSE_MS] : [];
  });
}

/** `at`, or the start of a turn's blink that is that near. */
export const withTurn = (at: number, blinks: readonly number[]) =>
  blinks.find((blink) => Math.abs(blink - at) < SAME_BLINK_MS) ?? at;

/** How far its turns leave its eyes open at `ms`, 0 to 1. */
export function lidsAt(actor: ComicActor, ms: number) {
  if (!actor.acts) return undefined;
  const open = turnBlinks(actor).map((at) => {
    const into = ms - at;
    if (into < 0) return 1;
    return into < CLOSE_MS ? 1 - into / CLOSE_MS : (into - CLOSE_MS) / OPEN_MS;
  });
  const least = Math.min(1, ...open);
  return least < 1 ? least : undefined;
}
