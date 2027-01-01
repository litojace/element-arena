/**
 * How a chapter's sheet of acting is written: for each panel of a comic, who
 * does what, and when. A file of its own beside the chapter's pages, as its
 * sounds are (soundscapes/): the pages say where everybody stands, the sheet
 * how they feel about it.
 *
 *   "ch3.row": {
 *     okay: {
 *       // It has seen who is scarier.
 *       duskveil: [["b0", "laugh"]],
 *       you: [["open", "listen"]],
 *     },
 *   },
 *
 * A panel is named as in the sheet of sounds (`page`, or `page/1` for its
 * second). A figure by who it is; the second of the same one, `duskveil/1`.
 */
import type { Gaze } from "../../../../art/story-faces";
import type { AnyMood } from "../../../../creature-design";
import type { GestureName } from "../gestures";

/**
 * When: `open`, so from the panel's start; as bubble 0, 1, … pops (`b0`), or
 * so many ms after or before it (`b0+900`, `b1-200`); or ms from the start.
 */
export type When =
  | "open"
  | number
  | `b${number}`
  | `b${number}+${number}`
  | `b${number}-${number}`;

export interface How {
  /** It is back by then; none: it goes on, or into the next. */
  until?: When;
  /** From the front, the paw on this side of the reader's screen leads. */
  paw?: "left" | "right";
  /** Its face, if not the one the gesture brings. */
  mood?: AnyMood;
  /** In place of the move its page has it play just then (a punch at the air
   *  that stood for a pointing paw). */
  instead?: true;
  /** It turns to the reader's side for this, where it stands, its eyes on whom
   *  it faced; and back by `until`, or stays so if its panel ends on it. */
  front?: true;
  /** It stands with its back to us, and turns side on, this way, for this; and
   *  back as with `front`. */
  faces?: "left" | "right";
  /** Where its eyes look from then on; "ahead": where its face does. */
  gaze?: Gaze | "ahead";
}

/** A gesture, or only a `face` (its `mood`, its `gaze`): a guest has no more. */
export type Cue = readonly [when: When, does: GestureName | "face", how?: How];

/** What one figure does in a panel; or why it does nothing as it speaks. */
export type Part = readonly Cue[] | { still: string };
export type PanelActing = Readonly<Record<string, Part>>;
/** One comic's, by panel. */
export type ActingSheet = Readonly<Record<string, PanelActing>>;
