/**
 * The pets Reel's moments, in seconds (each gag's own clock is its part of
 * the film). The song starts so a beat falls on the first gag's curl.
 */
export const FPS = 30;
/** Gag 1, the fountain: a trot, a stop short, the spiky ball, a shake. */
export const G1 = { stop: 0.8, curl: 0.88, shake: 2.48, end: 3.4 };
export const LENGTH = G1.end;
/** Seconds into the rendered song (music.spec.ts, MUSIC_SONG=pvp-alt). */
export const SONG_FROM = 0;
