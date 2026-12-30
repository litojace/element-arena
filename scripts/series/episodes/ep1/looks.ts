/** The beats that live on a look: whose faces are read, from when to when in
 *  the film, and what is told by them (check-faces.mts). */
import type { CharacterId } from "@arena/shared";

export interface Look {
  from: number;
  to: number;
  who: readonly CharacterId[];
  what: string;
}
const TWO = ["voltkit", "pyranda"] as const;
const ALL = [...TWO, "mossloth"] as const;
export const LOOKS: readonly Look[] = [
  { from: 38, to: 41.6, who: ALL, what: "the three read the label" },
  { from: 48.3, to: 51.6, who: ALL, what: "they look at each other" },
  { from: 59.1, to: 62.8, who: ALL, what: "nobody moves, then it knocks" },
  { from: 141.5, to: 144.9, who: TWO, what: "each looks at the next" },
  { from: 146.8, to: 147.7, who: ALL, what: "nobody says a word" },
];
