/**
 * A head turns behind shut eyes (story-comics.md, "Acting"): each
 * shuts them just before its panel turns it, and opens them on its new side.
 */
import { CLOSE_MS, OPEN_MS } from "../../../animation/face-change";
import type { ComicActor } from "../comic-types";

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

/** Turns this near one another are one whirl: its eyes stay shut all through
 *  it, never a blink for each. */
const WHIRL_MS = 400;

/** How far its turns leave its eyes open at `ms`, 0 to 1. */
export function lidsAt(actor: ComicActor, ms: number) {
  const blinks = turnBlinks(actor);
  const open = blinks.map((at, i) => {
    const into = ms - at,
      next = blinks[i + 1];
    if (into < 0) return 1;
    if (into < CLOSE_MS) return 1 - into / CLOSE_MS;
    if (next !== undefined && next - at < WHIRL_MS && ms < next + CLOSE_MS)
      return 0;
    return (into - CLOSE_MS) / OPEN_MS;
  });
  const least = Math.min(1, ...open);
  return least < 1 ? least : undefined;
}
