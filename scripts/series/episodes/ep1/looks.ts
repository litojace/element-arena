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
  { from: 38.8, to: 42.4, who: ALL, what: "the three read the label" },
  { from: 49.1, to: 52.4, who: ALL, what: "they look at each other" },
  { from: 59.9, to: 63.6, who: ALL, what: "nobody moves, then it knocks" },
  { from: 142.3, to: 145.7, who: TWO, what: "each looks at the next" },
  { from: 147.6, to: 148.5, who: ALL, what: "nobody says a word" },
];
