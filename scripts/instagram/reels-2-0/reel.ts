/** What a 2.0 Reel is (README.md here), and how it is cut on its song. */
import { beatFrames, type Song } from "./beats";
import type { MomentName } from "./game-sound";
import type { NamedMove } from "./named-moves";
import type { Opening } from "./openings";
import { FPS } from "./plan";
import type { Line } from "./words";

export type Reel = {
  /** What its first shot says it is about (opening.ts draws it). */
  opening?: Opening;
  /** The song, and how many seconds into it the Reel starts. */
  song: { track: Song; from: number };
  /**
   * The few game sounds that no fight makes, each on frame `at` of its shot
   * (-1: the end card), its loudest moment against the song's level (dB).
   */
  hits: {
    what: string;
    shot: number;
    at: number;
    sounds: Partial<Record<MomentName, number>>;
    /** Small enough that the song stays as it is under it. */
    soft?: true;
  }[];
  /** Each shot's film (OUT/raw/<film>.mp4), and the part of it that shows. */
  shots: {
    film: string;
    from: number;
    seconds: number;
    cut?: boolean;
    /** Its fight is heard, its loudest moment at this level (as `hits`). */
    sound?: number;
  }[];
  /** The lines, each over the shots `on` (first and last, from 0). */
  lines: (Line & {
    on: [first: number, last: number];
    /** It comes in this long into its first shot (s). */
    after?: number;
    /** And stays this long (s); its shots' whole time if left out. */
    stays?: number;
  })[];
  /** How far down its lines and names sit, where the usual place is taken. */
  wordsTop?: number;
  /** The moves whose icon and name show as they are cast. */
  moves?: NamedMove[];
  /** `cut`: it starts where the last shot's picture already is, no crossfade. */
  end: { colour: string; seconds: number; cut?: boolean };
};

/**
 * A Reel opens on a blow, `blow` frames in, on its song's downbeat; its cuts
 * fall on beats counted from there.
 */
export const BLOW = 9;
export const cutsOn = (song: Song, blow = BLOW) => {
  const onBeat = (n: number) => Math.round(blow + n * beatFrames(song));
  return {
    /** Seconds to beat `n`. */
    until: (n: number) => onBeat(n) / FPS,
    /** Seconds between two beats. */
    beats: (from: number, to: number) => (onBeat(to) - onBeat(from)) / FPS,
  };
};

/** The end card's call to play, and what is heard under it. */
export const PLAY_FREE: Reel["hits"][number] = {
  what: "Play free",
  shot: -1,
  at: 0,
  sounds: { go: 0, knockout: -2 },
};
