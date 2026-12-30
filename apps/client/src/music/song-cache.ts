/**
 * Which built files are songs (music-files.ts), by name, for the service
 * worker's cache of them (sw.ts): the game's hundreds of short sounds are
 * .m4a files too, and must not push a 3 MB song out of it. A place's songs
 * are named after it (song-turns.ts), so a new one fits.
 */
export const SONG_FILE =
  /^\/assets\/(?:(?:lobby|pvp|raid|spire)(?:-[a-z]+)?|victory|defeat|draw)-[\w-]{8}\.m4a$/;
