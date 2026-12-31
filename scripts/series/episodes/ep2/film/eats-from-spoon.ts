/**
 * Cindrake eats from its spoon, the same way in every shot: its mouth opens as
 * the spoon comes, the bowl rolls its open side to the mouth, so that we see
 * its back, the mouth closes on it and it rests there; it comes away with less
 * in it, and turns to us again. What was in it never goes while we see it.
 */
import { both, FRONT } from "../../../engine/arm-poses";
import { ease, mix } from "../../../engine/time";
import type { Actor } from "../cast/actors";
import type { HeldSpoon } from "../cast/spoon";
import { armsThrough } from "./moves";

/** Seconds of the shot: the paw goes up · the spoon is at the mouth · which
 *  closes on it · it leaves · it is where it stays. */
export interface Bite {
  up: number;
  there: number;
  closes: number;
  leaves: number;
  back: number;
}
type Arms = NonNullable<Actor["arms"]>;
interface Around {
  arms: Arms;
  turn: number;
  cake?: HeldSpoon["cake"];
}
const TO_ITS_MOUTH = { paw: { upper: 54, fore: 98 }, turn: 54 } as const;

/** How far it is to its mouth and back, 0 to 1. */
const atMouth = (t: number, { up, there, leaves, back }: Bite) =>
  ease(t, up, there) * (1 - ease(t, leaves, back));

/** What of an actor eats, from `before` to `after`. */
export function eatsFromSpoon(
  t: number,
  bite: Bite,
  before: Around,
  after: Around,
) {
  const near = atMouth(t, bite),
    now = t < bite.closes ? before : after,
    opens = mix(bite.up, bite.there, 0.4);
  return {
    near,
    ...(t < bite.back
      ? {
          mouth: (t > opens && t < bite.closes
            ? "agape"
            : "shut") as Actor["mouth"],
        }
      : {}),
    arms: armsThrough(
      [
        { at: -1, arms: before.arms },
        {
          at: bite.up,
          arms: both(TO_ITS_MOUTH.paw, FRONT.belly),
          over: bite.there - bite.up,
        },
        {
          ...{ at: bite.leaves, arms: after.arms },
          over: bite.back - bite.leaves,
        },
      ],
      t,
    ),
    spoon: {
      arm: "armL",
      turn: mix(now.turn, TO_ITS_MOUTH.turn, near),
      cake: now.cake,
      // (Its back to us from half way on, there and back.)
      roll: 180 * ease(near, 0.35, 0.95),
    } satisfies HeldSpoon,
  };
}
