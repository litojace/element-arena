/**
 * What each shot is about, for film/check-subjects.mts: these are seen whole
 * in its first frame, its middle and its last.
 */
import type { Subject } from "../../engine/subjects";

export interface ShotSubject {
  shows: readonly Subject[];
  /** Only so many seconds into it, where not in all three. */
  at?: readonly number[];
  /** Nobody and no box to look for: what is there instead. */
  instead?: string;
}
const only = (...shows: Subject[]): ShotSubject => ({ shows }),
  other = (instead: string): ShotSubject => ({ shows: [], instead });
const NUMBERED = ["the box", "the label", "the number"] as const,
  ON_HEAD = ["voltkit", "the number"] as const,
  THREE = ["voltkit", "pyranda", "mossloth"] as const;

export const SUBJECTS: Readonly<Record<number, ShotSubject>> = {
  1: only("voltkit", "voltkit's feet", ...NUMBERED),
  2: other("the red stamp"),
  3: other("the bakery's door, opening"),
  // (The 9 is to be read in 5, from the front.)
  4: only(...THREE),
  5: only(...ON_HEAD),
  6: only("pyranda"),
  7: only("pyranda"),
  8: only("pyranda", ...ON_HEAD),
  9: only(...ON_HEAD),
  10: other("the shadow on the wall"),
  11: only("pyranda"),
  12: only("mossloth"),
  13: { shows: ["cindrake"], at: [1.8] },
  14: only("cindrake"),
  15: only(...ON_HEAD),
  16: only("cindrake"),
  17: only("voltkit", ...NUMBERED),
  18: other("the row of cakes, and the oven"),
  19: only("pyranda"),
  20: only("cindrake"),
  21: only("cindrake", ...NUMBERED),
  22: only(...NUMBERED),
  23: only("cindrake", "the box", "the number"),
  24: only("cindrake", "the number"),
  25: { shows: ["voltkit"], at: [0.8, 1.8] },
  25.5: only("cindrake"),
  26: { shows: ["pyranda"], at: [0] },
  27: { shows: ["cindrake", ...NUMBERED], at: [0, 0.4] },
  28: other("two eyes in the white"),
  29: { shows: ["voltkit", "mossloth"], at: [1, 3.2] },
  29.5: { shows: ["cindrake", "the box", "the number"], at: [0.7, 2.2] },
  30: { shows: ["cindrake"], at: [0.75, 1.4] },
  // (It hops in.)
  31: { shows: ["voltkit", ...NUMBERED], at: [1, 1.75, 3.4] },
  32: only("mossloth"),
  33: only("voltkit", ...NUMBERED),
  34: only("mossloth"),
  35: only("pyranda"),
  36: other("the burning chestnut, and the oven"),
  37: other("the oven's door"),
  38: other("the spoon in the beam"),
  39: { shows: ["pyranda", "mossloth", "the box"], at: [1.8] },
  40: only("pyranda", "mossloth"),
  41: only("mossloth", "pyranda"),
  42: other("the spoon, coming out of the beam"),
  42.5: only("mossloth"),
  43: other("the spoon, sinking"),
  43.5: other("the puff of flour over the chimney"),
  44: only("cindrake"),
  45: only("cindrake"),
  46: only("cindrake"),
  47: only("voltkit"),
  48: only("cindrake"),
  49: only("voltkit"),
  50: { shows: ["the number"], at: [1.2, 2.7] },
  51: { shows: NUMBERED, at: [2.6] },
  52: only("cindrake"),
  53: only("pyranda"),
  54: only("cindrake"),
  55: only("cindrake"),
  56: other("the ink on the wall"),
  57: other("the lamps"),
  58: other("eyes in the dark"),
  59: other("eyes in the dark"),
  60: { shows: NUMBERED, at: [2.2] },
  61: only("pyranda", "the number"),
  62: only("cindrake"),
  63: { shows: NUMBERED, at: [4.5] },
  64: only(...NUMBERED),
};
