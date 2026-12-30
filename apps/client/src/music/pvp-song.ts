/**
 * PvP's songs take turns, one a match, in this order: each plays once before
 * any comes round again (owner, 22 Dec: "luân phiên thay đổi cho đỡ nhàm chán
 * pvp"; four songs since 30 Dec). Another song is a line here, and TypeScript
 * then asks for its file (music-files.ts, MUSIC_TRACKS). The song stays the
 * same from the room to the end of the match, and turns back in the hub after
 * its result (audio.ts, setTheme): a player who drops out and comes back hears
 * the one they left.
 */
export const PVP_SONGS = ["pvp", "pvp-alt", "pvp-funk", "pvp-hero"] as const;
export type PvpSong = (typeof PVP_SONGS)[number];
export const isPvpSong = (theme: string): theme is PvpSong =>
  (PVP_SONGS as readonly string[]).includes(theme);
/**
 * The song whose turn it is, kept on the device between visits by its name,
 * so a build with more or fewer songs reads it too: a name it doesn't know
 * starts the round again.
 */
const KEY = "arena-pvp-song";
let turn: number | undefined;

function current() {
  if (turn === undefined) {
    let saved = -1;
    try {
      saved = PVP_SONGS.indexOf(localStorage.getItem(KEY) as PvpSong);
    } catch {
      /* No storage: the first song starts. */
    }
    turn = Math.max(0, saved);
  }
  return turn;
}
/** The song the next (or running) PvP match plays. */
export const pvpSong = () => PVP_SONGS[current()];
/** The match is over: the next one plays the song after this one. */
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
