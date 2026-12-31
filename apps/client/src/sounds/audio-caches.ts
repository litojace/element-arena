/**
 * Which built files are songs (music-files.ts), by name: the game's hundreds
 * of short sounds are .m4a files too. A place's songs are named after it
 * (music/song-turns.ts), so a new one fits; the story's are its tune's
 * (music/chapter-tunes.ts).
 */
export const SONG_FILE =
  /^\/assets\/(?:(?:lobby|pvp|raid|spire)(?:-[a-z]+)?|victory|defeat|draw|tune-[a-z]+-(?:calm|trouble))-[\w-]{8}\.m4a$/;

/**
 * The service worker's caches of the recordings (sw.ts), on the device's disk
 * and not in memory; the first rule that matches a file keeps it. Songs and
 * sounds are apart so that sounds never push a 3 MB song out. Each has room
 * for all of its kind and a few of an older version
 * (tests/unit/audio-caches.test.ts).
 */
export const AUDIO_CACHES = [
  // Thirteen songs and a chapter's two, each fetched as it is about to play:
  // 30 MB in all today.
  { cache: "arena-music-v1", test: SONG_FILE, type: "audio/", max: 20 },
  // The recorded sounds (sounds/): about 220 files, 4 MB in all.
  {
    cache: "arena-sounds-v1",
    test: /^\/assets\/[^/]+\.m4a$/,
    type: "audio/",
    max: 320,
  },
] as const;
