/** Shot 59b, very near: the keys by Shadopus's eye tremble, jingle, lift all at
 *  once and stand straight out to our right, until their ring is tight. */
import { bump, ease, mix, swings } from "../../../engine/time";
import { KEYS } from "../plan/moments";
import { underTheTank } from "../props/under-the-tank";
import {
  KEYS_NEAR,
  KEYS_NEARER,
  SECOND_VISITOR,
} from "../shots/second-visitor";
import { shotOf, type Clip } from "./clip";

/** In degrees: a little past straight out, and back. */
const OUT = -92;
const SEES = [1, 1.16] as const;

export const KEYS_LIFT: Clip = {
  shot: shotOf(SECOND_VISITOR, 59.5),
  seconds: 1.5,
  moves(t, _, { staff }) {
    const trembles =
        (1.6 * ease(t, KEYS.tremble, KEYS.tremble + 0.1) +
          2.4 * ease(t, KEYS.jingle - 0.04, KEYS.jingle + 0.04)) *
        mix(1, 0.45, ease(t, KEYS.lift, KEYS.tight)),
      lifts = ease(t, KEYS.lift, KEYS.tight - 0.08),
      sees = ease(t, ...SEES);
    return {
      lens: KEYS_NEAR,
      who: [],
      before: underTheTank({
        open: mix(0.8, 1.1, sees) * (1 - 0.3 * bump(t, SEES[0] - 0.1, SEES[1])),
        looks: { x: mix(0.5, 0.95, sees), y: mix(0.06, 0.55, sees) },
        palm: { out: 1, turned: 1 },
        ...KEYS_NEARER,
        keys: {
          ...{ art: staff.keys, out: 1 },
          swings:
            OUT * lifts +
            trembles * Math.sin(t * 46) -
            9 * swings(t, KEYS.tight - 0.08, 24, 7),
          pulled: 16 * ease(t, KEYS.tight - 0.06, KEYS.tight + 0.04),
        },
      }),
    };
  },
};
