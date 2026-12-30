/**
 * Which songs each place plays. Where a place has more than one they take
 * turns, in this order: each plays once before any comes round again (owner,
 * 22 Dec: "luân phiên thay đổi cho đỡ nhàm chán pvp"; every place since
 * 30 Dec). Another song is its name here, and TypeScript then asks for its
 * file (music-files.ts, MUSIC_TRACKS). A name is its place's, or its place's
 * and a word ("raid-charge"): sounds/audio-caches.ts knows songs by that.
 */
export const SONGS = {
  /** The Lobby, the Plaza and every menu. */
  lobby: ["lobby", "lobby-stroll"],
  /** Every match against players or bots, and a story stage with no boss. */
  pvp: ["pvp", "pvp-alt", "pvp-funk", "pvp-hero"],
  /** Every raid boss, the whole fight. */
  raid: ["raid", "raid-charge"],
  /** The Spire: one song a climb, however many floors. */
  spire: ["spire", "spire-climb"],
} as const;
export type SongPlace = keyof typeof SONGS;
export type Song = (typeof SONGS)[SongPlace][number];

const PLACES = Object.keys(SONGS) as SongPlace[];
const songsOf = (place: SongPlace): readonly Song[] => SONGS[place];
/** Whose song it is; none for a result's tune. */
export const placeOf = (theme: string): SongPlace | undefined =>
  PLACES.find((place) => (songsOf(place) as readonly string[]).includes(theme));
export const isHubSong = (theme: string) => placeOf(theme) === "lobby";

/**
 * The turn is kept on the device by the song's name, so a build with more or
 * fewer songs reads it too: a name it doesn't know starts the round again.
 */
const key = (place: SongPlace) => `arena-${place}-song`;
/** This visit's turns, once read. */
const turns = new Map<SongPlace, Song>();

function savedSong(place: SongPlace) {
  try {
    const saved = localStorage.getItem(key(place));
    return songsOf(place).find((song) => song === saved);
  } catch {
    /* No storage: the first song starts. */
    return undefined;
  }
}
/** The song whose turn it is in a place. */
export function songOf(place: SongPlace): Song {
  let song = turns.get(place);
  if (!song) {
    song = savedSong(place) ?? songsOf(place)[0];
    turns.set(place, song);
  }
  return song;
}
/** Save the song after this one for the next visit; this visit keeps its own. */
export function turnNextVisit(place: SongPlace): Song {
  const songs = songsOf(place);
  const next = songs[(songs.indexOf(songOf(place)) + 1) % songs.length];
  if (songs.length > 1)
    try {
      localStorage.setItem(key(place), next);
    } catch {
      /* No storage: the turns still go on in this visit. */
    }
  return next;
}
/** This song's turn is over: the next one's begins now. */
export function turnSong(place: SongPlace) {
  turns.set(place, turnNextVisit(place));
}
/** Read the saved turns again (tests). */
export function forgetTurns() {
  turns.clear();
}
