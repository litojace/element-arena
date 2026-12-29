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
  { from: 38, to: 41.7, who: ALL, what: "the three read the label" },
  { from: 48.7, to: 52, who: ALL, what: "they look at each other" },
  { from: 59.5, to: 63.2, who: ALL, what: "nobody moves, then it knocks" },
  { from: 144.8, to: 148.2, who: TWO, what: "each looks at the next" },
  { from: 150.1, to: 151, who: ALL, what: "nobody says a word" },
];
