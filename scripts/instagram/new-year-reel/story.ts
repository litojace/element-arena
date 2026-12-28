/**
 * The New Year film's moments, in seconds, in one place: every part reads
 * them from here. The song starts so its accent falls on BURST.
 */
export const FPS = 30;
export const LENGTH = 12.3;
/** The opening before the film's 0 (s): the 2.0 Reels' own, 73 frames
 * (scripts/instagram/reels-2-0/openings.ts OPENS, on its branch). */
export const OPENS = 73 / FPS;

/** Opens close on Auralynx's sparkler, Lumoth's eyes on it. */
export const PULL = 0.7;
/** The camera is back: the whole Plaza. */
export const WIDE = 2.0;
/** Small fireworks over the roofs. */
export const POPS = [0.85, 1.55, 2.3];
/** The camera moves in close on Cindrake and the rocket, and is there. */
export const LEAN = 2.5;
export const THERE = 3.2;
/**
 * Who lights it, told so it reads without sound (owner, 25 Dec: "ai là
 * người đốt vậy, có phải cindrake dùng đuôi nó đốt ko?"): Cindrake looks at
 * the rocket, then at us with a grin, lifts its tail as the flame grows,
 * swings it down so the flame rests on the fuse's end (TOUCH, held), and the
 * spark runs along the fuse (FUSE to LAUNCH) while it hops back, ears covered.
 */
export const LOOK = 3.25;
export const GRIN = 3.7;
export const LIFT = 3.95;
export const TOUCH = 4.55;
export const FUSE = 4.9;
export const LAUNCH = 5.7;
/** The camera rises with the rocket and opens out to the whole sky. */
export const BACK = 5.75;
export const HOME = 7.6;
/** The big burst over the fountain: everyone looks up. */
export const BURST = 7.6;
/** The words, then the wordmark. */
export const TITLE = 8.8;
export const MARK = 9.3;
/** Lumoth gives up on the sky and comes back to the sparkler. */
export const RETURN = 9.7;
/** Seconds into the song. song.py lays its tune on this film's own moments
 *  (the chorus starts on BURST), so it plays from its start. */
export const SONG_FROM = 0;
