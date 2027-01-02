/**
 * How long your keys rest: after as many notes as the server lets through in
 * its window (NOTE_PACE), the next waits until the oldest is out of it. Only
 * shown on the keys; the server does the refusing.
 */
import {
  NOTE_PACE,
  type NoteAudience,
} from "../../../../../packages/shared/src/keeper-notes";

/** Seconds until another note may sound; `presses`: when yours did (s),
 * oldest first. */
export function restLeft(
  presses: readonly number[],
  now: number,
  who: NoteAudience,
) {
  const { most, withinMs } = NOTE_PACE[who],
    oldest = presses.at(-most);
  return oldest === undefined ? 0 : Math.max(0, oldest + withinMs / 1000 - now);
}
/** The presses that can still count, for whoever hears you. */
export const stillCounted = (presses: readonly number[], now: number) =>
  presses.filter(
    (at) =>
      now - at <
      Math.max(...Object.values(NOTE_PACE).map((p) => p.withinMs)) / 1000,
  );
