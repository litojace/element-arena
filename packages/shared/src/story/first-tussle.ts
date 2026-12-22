/**
 * First Tussle, the last stage of the story (docs/story/finale.md, "T5"):
 * a fight won by letting a baby land its first hit. Its numbers and what a
 * room tells the game about it; how Fawnfare behaves is the server's
 * (apps/server/src/story/floor/first-tussle.ts).
 */

/** Fawnfare's seat in the room (a `Fighter` with `body: "fawnfare"`). */
export const FAWNFARE_ID = "fawnfare";
export const FAWNFARE_NAME = "Fawnfare";
/** The event of your bump back: DO! sounds on it (its ability id). */
export const TUSSLE_NOTE = "tussle-note";

export const FIRST_TUSSLE = {
  /** Where it waits: the gap at the top of the Octave's ring. */
  start: { x: 800, y: 220 },
  /** How far below it you stand when the bell goes. */
  apart: 280,
  /** Its health; it never falls below 1. */
  health: 100,
  /** It looks at Halcyra, then at you (s). */
  hello: 1,
  /** Its run (px/s): this, more after each miss, never past the most. */
  trot: {
    speed: 170,
    perMiss: 15,
    most: 215,
    /** A chase this long (s) without reaching you counts as a miss. */
    tired: 5,
  },
  /**
   * It stops beside you, this far off, and aims for this long (px, s):
   * from the side, so the two of you and the hit are seen whole.
   */
  wobble: { at: 70, seconds: 0.6 },
  /**
   * Its one move: how long it lasts, when it lunges and when it lands (s),
   * where it touches you (px between you), how far in front of it that
   * still counts (px, to your edge), and how wide (the cosine of half its
   * arc).
   */
  headbutt: {
    seconds: 0.7,
    lunge: 0.28,
    contact: 0.45,
    touch: 44,
    reach: 40,
    arc: 0.5,
    damage: 1,
  },
  /** It missed: it runs on this far (px), then sits down, surprised (s). */
  miss: { past: 90, seconds: 0.8 },
  /** From this try on it can't miss: the room walks it in, at this speed (px/s). */
  sure: { from: 4, speed: 640 },
  /** At 1 health it sits, dizzy and laughing, then is up with this health. */
  dizzy: { seconds: 1.5, health: 50 },
  /** A hit slides it at most this far (px); it can slide again this fast (px/s). */
  push: { most: 40, recover: 60 },
  /**
   * Its hit has landed and everything holds, for you: an answer sounds no
   * sooner than `least` (s), and after `nudge` (s) Auralynx says one line.
   */
  bonk: { least: 0.25, nudge: 8 },
  /**
   * The note rings before the stage ends (s): the client shows the hall
   * awake and opens the last page within it (story/finale/hall-awakes.ts).
   */
  note: 3,
} as const;

/**
 * What Fawnfare is doing: `bonk` its hit has landed and the room waits for
 * you, `note` you answered and DO! rings.
 */
export type TussleStep =
  "hello" | "trot" | "wobble" | "headbutt" | "miss" | "dizzy" | "bonk" | "note";

/** First Tussle as every snapshot tells it (StorySnapshot.tussle). */
export interface TussleSnapshot {
  step: TussleStep;
  /** The room's time the step began. */
  since: number;
  /** Misses so far. */
  misses: number;
}

/** Seconds a player who stands still waits for its hit, from the bell. */
export const stillPlayerSeconds = () =>
  FIRST_TUSSLE.hello +
  Math.hypot(FIRST_TUSSLE.apart, FIRST_TUSSLE.wobble.at) /
    FIRST_TUSSLE.trot.speed +
  FIRST_TUSSLE.wobble.seconds +
  FIRST_TUSSLE.headbutt.contact;
