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
    ...{ who: "pyranda", from: 59, to: 61.7, most: 0.09 },
    why: "out of the picture, on his way to where he is seen next",
  },
  {
    ...{ who: "voltkit", from: 79.3, to: 80.2, most: 0.86 },
    why: "in the air: down from the beam, only his tail to be seen",
  },
  {
    ...{ who: "voltkit", from: 101, to: 101.2, most: 0.13 },
    why: "turns round at full speed, facing us for five frames",
  },
  {
    ...{ who: "voltkit", from: 144.9, to: 148.3, most: 0.15 },
    why: "edges away from that box on his seat",
  },
  {
    ...{ who: "pyranda", from: 144.9, to: 148.3, most: 0.22 },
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
