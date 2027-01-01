/** Shot 3: the door bangs open, and Voltkit leaps out into the neon with the box
 *  on its head. "We made it!" Then it breathes hard, and looks round for the
 *  others. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, SIDE, turning } from "../../../engine/arm-poses";
import { hangingLegs, legsBetween, type LegPose } from "../../../engine/legs";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix, swings } from "../../../engine/time";
import { leansBack } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import type { BoxOnHead } from "../cast/the-box";
import { ARRIVES } from "../plan/moments";
import { comesNearer, FORTY_FLOORS, IN_THE_DOOR } from "../shots/forty-floors";
import { shotOf, type Clip } from "./clip";
import { lineIn, saying } from "./lines";

const WE_MADE_IT = lineIn(3, "ep3-n4-voltkit-made-it-1");
const { bangs: BANGS, leaps: LEAPS, lands: LANDS } = ARRIVES;
/** The leaf is out of its way. */
const SEEN = BANGS + 0.06;
/** How high it goes over the sill, in heights. */
const LEAP = 0.34;
/** It bounces on its toes with the words, once. */
const CHEERS = { at: WE_MADE_IT.at + 0.84, long: 0.34, high: 0.09 } as const;
/** Both mitts as high as they go. */
const CHEER = { upper: 86, fore: 138 } as const;
/** It looks back for the others. */
const LOOKS = 1.58;
/** The box goes up after it has come down, and settles. */
const BOX_HOPS = { at: LANDS + 0.03, long: 0.2, high: 7 } as const;

const flownAt = (t: number) => clamp((t - LEAPS) / (LANDS - LEAPS)),
  upAt = (t: number) => {
    const k = flownAt(t);
    return (
      LEAP * 4 * k * (1 - k) +
      CHEERS.high * bump(t, CHEERS.at, CHEERS.at + CHEERS.long)
    );
  };
/** In the air they hang apart, one a little after the other. */
function legsAt(up: number): readonly LegPose[] | undefined {
  if (up < 0.012) return undefined;
  const far = clamp(up / 0.12);
  return legsBetween(hangingLegs(0, 0), hangingLegs(0.6, 4), far);
}
/** Flung to its stop, and back off it. */
const doorAt = (t: number) =>
  mix(0.1, 1, ease(t, 0, BANGS + 0.09)) -
  0.1 * bump(t, BANGS + 0.09, BANGS + 0.4);
const boxAt = (t: number): BoxOnHead => ({
  onHead: true,
  hops: BOX_HOPS.high * bump(t, BOX_HOPS.at, BOX_HOPS.at + BOX_HOPS.long),
  tip: 5 * swings(t, LANDS, 12, 5),
});

export const BURSTS_OUT: Clip = {
  shot: shotOf(FORTY_FLOORS, 3),
  seconds: 2,
  faces: {
    voltkit: [{ from: LOOKS, mood: "normal", plain: true }],
  },
  moves(t, { who: [voltkit] }) {
    const k = flownAt(t),
      up = upAt(t),
      lands =
        bump(t, LANDS - 0.02, LANDS + 0.26) +
        0.5 * bump(t, CHEERS.at + CHEERS.long - 0.03, CHEERS.at + 0.52),
      // Out of breath, as the whole body shows.
      pants = ease(t, 1.35, 1.6) * Math.sin((t - 1.35) * 15),
      looks = t >= LOOKS;
    const it: Actor = {
      ...{ ...voltkit, says: undefined },
      at: {
        x: mix(IN_THE_DOOR.x, voltkit.at.x, k),
        y: mix(IN_THE_DOOR.y, voltkit.at.y, k),
        up,
      },
      legs: legsAt(up),
      plain: looks,
      mood: looks ? "normal" : "happy",
      mouth: saying(WE_MADE_IT, t, t < LANDS ? "agape" : "open", "happy"),
      tail: swaying(TAILS.pleased, t * 2.2, 8),
      box: boxAt(t),
      facing: looks ? "left" : "down",
      arms: looks
        ? both(SIDE.farHangs, SIDE.hangs)
        : turning(
            both(FRONT.balances),
            turning(both(CHEER), both(FRONT.hangs), ease(t, 1.3, 1.56)),
            ease(t, LANDS + 0.04, LANDS + 0.2),
          ),
      act(s) {
        alive(s, t, 5, 0.6);
        s.squash(
          1 + 0.09 * lands - 0.05 * bump(t, LEAPS, LANDS) + 0.012 * pants,
          1 -
            0.13 * lands -
            0.1 * (1 - ease(t, LEAPS - 0.02, LEAPS + 0.06)) +
            0.06 * bump(t, LEAPS, LANDS) -
            0.02 * pants,
        );
        // It turns on a small hop, and leans to see down the stairs.
        s.move(0, -2.5 * bump(t, LOOKS - 0.08, LOOKS + 0.12));
        leansBack(s, -7 * ease(t, LOOKS + 0.06, LOOKS + 0.3));
        s.shut(blinks(t, [LOOKS - 0.05]));
      },
    };
    return {
      lens: comesNearer(ease(t, LEAPS - 0.1, LANDS + 0.35)),
      state: { stairsDoor: doorAt(t) },
      // (Until the leaf has swung past it, it is in the dark behind it.)
      who: t < SEEN ? [] : [it],
    };
  },
};
