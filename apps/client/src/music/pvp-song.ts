import type { BackgroundTheme } from "../music-files";

/**
 * PvP's songs take turns, one a match (owner, 22 Dec: "luân phiên thay đổi
 * cho đỡ nhàm chán pvp"). The song stays the same from the room to the end
 * of the match, and turns back in the hub after its result (audio.ts,
 * setTheme): a player who drops out and comes back hears the one they left.
 */
export const PVP_SONGS: readonly BackgroundTheme[] = ["pvp", "pvp-alt"];
/** The song whose turn it is, kept on the device between visits. */
const KEY = "arena-pvp-song";
let turn: number | undefined;

function current() {
  if (turn === undefined) {
    let saved = -1;
    try {
      saved = PVP_SONGS.indexOf(localStorage.getItem(KEY) as BackgroundTheme);
    } catch {
      /* No storage: the first song starts. */
    }
    turn = Math.max(0, saved);
  }
  return turn;
}
/** The song the next (or running) PvP match plays. */
export const pvpSong = () => PVP_SONGS[current()];
/** The match is over: the next one plays the other song. */
export function turnPvpSong() {
  turn = (current() + 1) % PVP_SONGS.length;
  try {
    localStorage.setItem(KEY, PVP_SONGS[turn]);
  } catch {
    /* No storage: the turns still go on in this visit. */
  }
}
/** Read the saved turn again (tests). */
export function forgetPvpTurn() {
  turn = undefined;
}
