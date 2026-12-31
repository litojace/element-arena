/** One line of dialogue, measured and ready to be given a bubble. */
import type { BubbleVoice } from "../comic-types";
import type { Broken } from "./line-breaks";
import type { Oval } from "./oval";
import type { Tail, TailGoal } from "./tail";

export interface Speech {
  /** Its line's key: a hand's strays come from it, and errors name it. */
  line: string;
  voice: BubbleVoice;
  /** When it is said, ms into the panel. */
  at: number;
  /** The runs its words may break between (line-breaks.ts). */
  pieces: readonly string[];
  /** A line's width, px. */
  measure(line: string): number;
  /** A line's height, px. */
  lineHeight: number;
  /** Its letters' size, of the smallest phone's 12 px. */
  unit: number;
  /** The place its data gives it: a wish, not a wall. Px. */
  wish: { left: number; right: number; top: number };
  /** Its speaker said the one before too: the two are joined. */
  follows: boolean;
  /** Who its tails go to (two who speak in one breath have one each). */
  goals: readonly TailGoal[];
  /** Its name's width, px, and whether it is shown: at the speaker's first
   *  line, and wherever the tail alone can't say who speaks. */
  name: number;
  named: boolean;
}

/** Whose the tail of a line is, once the page has settled: its own. Or, with
 *  `next` joined to it, that one's: it has a tail only until then ("first"),
 *  or none ("none": the two are said at once). */
export type TailTime = "settled" | "first" | "none";
export const tailTimeOf = (
  speech: Speech,
  next: Speech | undefined,
): TailTime =>
  !next?.follows ? "settled" : next.at > speech.at ? "first" : "none";

/** A bubble given its place. */
export interface Bubble extends Oval {
  speech: Speech;
  words: Broken;
  tails: readonly Tail[];
  /** Whether its name shows over it. */
  named: boolean;
}
