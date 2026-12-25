/**
 * The film's moments, in seconds, in one place: every part reads them from
 * here, so moving one moves all that hangs on it. The song starts so that
 * its swell falls on LIGHTS and an accent on STAR (find-accent.py).
 */
export const FPS = 30;
export const LENGTH = 11;

/** Voltkit's tail sparks and the lights start up the tree. */
export const LIGHTS = 1.23;
/** The lights reach the top. */
export const LIT = 2.35;
/** The camera leans in on Pyranda and the snowman, and is there. */
export const LEAN = 2.55;
export const THERE = 3.4;
/** Pyranda's tail flares. */
export const FLARE = 3.35;
/** The snowman has had enough: it glares. */
export const GLARE = 5.05;
/** Pyranda turns round and sees. */
export const TURN = 5.75;
/** The camera eases back out, and is back. */
export const BACK = 6.75;
export const HOME = 7.85;
/** The star lights, then the words. */
export const STAR = 7.81;
export const TITLE = 8.25;
export const MARK = 8.7;
/** Seconds into the rendered song (music.spec.ts, MUSIC_SONG=lobby) the film
 *  starts: a quiet bar, and the band comes back on LIGHTS. */
export const SONG_FROM = 44.48;
