/**
 * The film's moments, in seconds, in one place: every part reads them from
 * here, so moving one moves all that hangs on it. The song starts so that
 * its swell falls on LIGHTS and an accent on STAR (find-accent.py).
 */
export const FPS = 30;
export const LENGTH = 11;

/** The picture opens close on Voltkit. Its tail sparks and the lights start up the tree. */
export const LIGHTS = 0.6;
/** The lights reach the top. */
export const LIT = 1.95;
/** The camera leans in on Pyranda and the snowman, and is there. */
export const LEAN = 2.15;
export const THERE = 2.95;
/** Pyranda's tail flares. */
export const FLARE = 2.87;
/** The snowman has had enough: it glares. */
export const GLARE = 4.6;
/** Pyranda turns round and sees. */
export const TURN = 5.18;
/** The camera eases back out, and is back. */
export const BACK = 6.25;
export const HOME = 7.45;
/** The star lights, then the words. */
export const STAR = 7.45;
export const TITLE = 7.95;
export const MARK = 8.45;
/** The words stand, and small lives go on: a blink, a last look, a drip. */
export const HOLD = 8.8;
/** Seconds into the rendered song (music.spec.ts, MUSIC_SONG=lobby) the film
 *  starts: a quiet bar, and the band comes back on LIGHTS. */
export const SONG_FROM = 45.15;
