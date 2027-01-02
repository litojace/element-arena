/*
 * A plain line that nobody has to read now: it waits for a Lobby with nothing
 * in front and nothing on its way. Said behind a match's results, it lay over
 * the fighter screen, the save-account sheet or the story's film that came
 * next (2 Jan 2027).
 */
import { lobbyFree } from "./lobby-free";
import { premiereAhead } from "./story-intro-wiring";
import { toast } from "./toast";

/** What comes up on its own comes within this of the Lobby being free. */
const SETTLED_MS = 1500;

let waiting: string | undefined;
let settling: ReturnType<typeof setTimeout> | undefined;

/** Keep `message` for the next free Lobby (the latest one only). */
export function noteForLobby(message: string) {
  waiting = message;
}
/** The Lobby may be free: say what waits, if it still is in a moment. */
export function maybeSayLobbyNote() {
  clearTimeout(settling);
  if (waiting === undefined) return;
  settling = setTimeout(() => {
    if (waiting === undefined || !lobbyFree() || premiereAhead()) return;
    toast(waiting);
    waiting = undefined;
  }, SETTLED_MS);
}
