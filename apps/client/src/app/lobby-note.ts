/*
 * A plain line that nobody has to read now: it waits for a Lobby with nothing
 * in front and nothing on its way. Said behind a match's results, it lay over
 * the fighter screen, the save-account sheet or the story's film that came
 * next (2 Jan 2027).
 *
 * The fight imports this, so it knows nothing of the Lobby itself: who asks
 * says when it is free, and how to say the line.
 */

/** What comes up on its own comes within this of the Lobby being free. */
const SETTLED_MS = 1500;

let waiting: string | undefined;
let settling: ReturnType<typeof setTimeout> | undefined;

/** Keep `message` for the next free Lobby (the latest one only). */
export function noteForLobby(message: string) {
  waiting = message;
}
/** The Lobby may be `free`: say what waits, if it still is in a moment. */
export function maybeSayLobbyNote(
  free: () => boolean,
  say: (message: string) => void,
) {
  clearTimeout(settling);
  if (waiting === undefined) return;
  settling = setTimeout(() => {
    if (waiting === undefined || !free()) return;
    say(waiting);
    waiting = undefined;
  }, SETTLED_MS);
}
