/** Where check-order.mts finds a limb of its owner's covered in this episode,
 *  and what covers it is right: each was looked at up close. */
import type { CharacterId } from "@arena/shared";

export interface CoveredOnPurpose {
  from: number;
  to: number;
  who: CharacterId;
  limb: string;
  why: string;
}
const COVERED: readonly CoveredOnPurpose[] = [
  {
    ...{ from: 19.1, to: 19.4, who: "pyranda", limb: "armL folded in" },
    why: "that arm is behind the nut bag; only its outer line is to be seen",
  },
  {
    ...{ from: 77.9, to: 85.2, who: "pyranda", limb: "armL folded in" },
    why: "he is a ball: his tail is wound round all of him but eye and feet",
  },
];
export const coveredOnPurpose = (t: number, who: string, limb: string) =>
  COVERED.find(
    (it) => it.who === who && it.limb === limb && t >= it.from && t <= it.to,
  );
