/** What a player is given: notes in seconds, and how high. */
import { semitones } from "../dsp";

/** One note, on the piece's own clock. */
export interface Note {
  at: number;
  /** Semitones about A3, as the tune's (tune.ts). */
  high: number;
  /** Held for so long, in seconds. */
  for: number;
  /** 1 as the player plays it. */
  loud?: number;
  /** Slides to there by its end, in the same semitones. */
  slides?: number;
}
export const hertz = (high: number) => 220 * semitones(high);
