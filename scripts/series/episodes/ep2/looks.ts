/** The shots that live on a look (HANDOVER.md, "Two faces, one look"): whose
 *  faces are read there, and what is told by them. No two of them may have
 *  their eyes shut at once (film/look-lost.ts). */
import type { CharacterId } from "@arena/shared";

export interface Look {
  who: readonly CharacterId[];
  what: string;
}
const THREE = ["pyranda", "voltkit", "mossloth"] as const;
const FOUR = [...THREE, "cindrake"] as const;
export const LOOKS: Readonly<Record<number, Look>> = {
  11: { who: THREE, what: "the three stare at the shadow" },
  22: { who: ["cindrake", "mossloth"], what: "all freeze at the knock" },
  43: { who: FOUR, what: "four heads sink with the spoon" },
  55: { who: THREE, what: "three heads turn to the wall" },
  58: { who: FOUR, what: "four pairs of eyes in the dark" },
  59: { who: FOUR, what: "three look at each other: not you?" },
};
