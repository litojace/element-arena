/** Where somebody in episode 1 goes over the ground on feet, or a seat, that do
 *  not step, and is meant to: in the film's seconds. Each was looked at frame by
 *  frame. check-steps.mts tells them apart. */
import type { CharacterId } from "@arena/shared";

export interface DriftMeant {
  who: CharacterId;
  from: number;
  to: number;
  /** So far at most, as a share of its height. */
  most: number;
  why: string;
}
const DRIFTS_MEANT: readonly DriftMeant[] = [
  {
    ...{ who: "pyranda", from: 59.8, to: 62.5, most: 0.09 },
    why: "out of the picture, on his way to where he is seen next",
  },
  {
    ...{ who: "voltkit", from: 80.1, to: 81, most: 0.86 },
    why: "in the air: down from the beam, only his tail to be seen",
  },
  {
    ...{ who: "voltkit", from: 101.8, to: 102, most: 0.13 },
    why: "turns round at full speed, facing us for five frames",
  },
  {
    ...{ who: "voltkit", from: 145.7, to: 149.1, most: 0.15 },
    why: "edges away from that box on his seat",
  },
  {
    ...{ who: "pyranda", from: 145.7, to: 149.1, most: 0.22 },
    why: "sits down, a little nearer to the others",
  },
];
export const driftMeant = (
  who: string,
  { from, to }: { from: number; to: number },
  drift: number,
) =>
  DRIFTS_MEANT.find(
    (it) =>
      it.who === who && from >= it.from && to <= it.to && drift <= it.most,
  );
