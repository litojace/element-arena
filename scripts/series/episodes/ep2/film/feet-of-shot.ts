/** In the page: the feet of everybody who stands in profile in a shot, against
 *  what its lens has on that ground. For check-feet.mts. */
import { FEET_APART, farSoleHigher } from "../../../engine/feet-apart";
import { RIG_TALL } from "../../../engine/rig-size";
import { standsOn } from "../kitchen/ground-under";
import { higherBehind, lands } from "../kitchen/lens";
import { drawnAt } from "./drawn-at";

export interface FeetSeen {
  who: string;
  /** In seconds of the shot. */
  t: number;
  /** How much higher the far sole is than the near one, in the film's pixels:
   *  as it is drawn, and as the lens has the ground there. */
  drawn: number;
  lens: number;
}
export const feetOfShot = (
  number: number,
  times: readonly number[],
): FeetSeen[] =>
  drawnAt(number, times).flatMap(({ lens, actors }, i) =>
    actors.flatMap((it): FeetSeen[] => {
      const inProfile = it.facing === "left" || it.facing === "right",
        higher = farSoleHigher(it.legs);
      if (!inProfile || it.sits || it.lifted || it.onWall) return [];
      if (higher === undefined || !standsOn(it.at)) return [];
      const { size } = lands(lens, it.at);
      return [
        {
          ...{ who: it.id, t: times[i] },
          drawn: (higher / RIG_TALL) * size,
          lens: higherBehind(lens, it.at, FEET_APART / RIG_TALL) * size,
        },
      ];
    }),
  );
