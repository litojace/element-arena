/**
 * Which built files are songs (music-files.ts), by name, for the service
 * worker's cache of them (sw.ts): the game's hundreds of short sounds are
 * .m4a files too, and must not push a 3 MB song out of it. PvP's songs are
 * all named "pvp" or "pvp-<word>" (music/pvp-song.ts), so a new one fits.
 */
export const SONG_FILE =
  /^\/assets\/(?:lobby|pvp(?:-[a-z]+)?|raid|spire|victory|defeat|draw)-[\w-]{8}\.m4a$/;
