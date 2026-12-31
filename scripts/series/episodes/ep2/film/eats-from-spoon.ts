/**
 * Cindrake eats from its spoon, the same way in every shot: its mouth opens as
 * the spoon comes, the bowl rolls its open side to the mouth, so that we see
 * its back, the mouth closes on it and it rests there; it comes away with less
 * in it, and turns to us again. What was in it never goes while we see it.
 */
import { both, FRONT } from "../../../engine/arm-poses";
import { bump, ease, mix } from "../../../engine/time";
import type { Mouth } from "../../../engine/talking-heads";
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
const TO_ITS_MOUTH = { paw: { upper: 44, fore: 180 } } as const;

/** Seconds its bowl takes to come out of the mouth, before the paw goes. */
const SLIDES = 0.1;
/** How far it is to its mouth and back, 0 to 1. */
const atMouth = (t: number, { up, there, leaves, back }: Bite) =>
  ease(t, up, there) * (1 - ease(t, leaves + SLIDES * 0.8, back));

/** How far its bowl is in it: in as the mouth closes, out as the paw leaves. */
const inMouth = (t: number, { there, closes, leaves }: Bite) =>
  ease(t, there - 0.02, closes - 0.02) * (1 - ease(t, leaves, leaves + SLIDES));

/** What of an actor eats, from `before` to `after`. */
export function eatsFromSpoon(
  t: number,
  bite: Bite,
  before: Around,
  after: Around,
) {
  const near = atMouth(t, bite),
    now = t < bite.closes ? before : after,
    opens = mix(bite.up, bite.there, 0.4),
    gone = bite.leaves + SLIDES + 0.03,
    fed = t > opens && t < gone,
    mouth: Mouth = fed ? "fed" : "shut",
    // (It gives way to the bowl once more as that comes out.)
    open =
      ease(t, opens - 0.03, opens + 0.07) *
        (1 - ease(t, bite.closes - 0.05, bite.closes)) +
      0.7 * bump(t, bite.leaves - 0.03, gone);
  return {
    near,
    // (Told twice, since a still's open mouth says something: film/life.ts.)
    ...(t < bite.back ? { mouth, whenQuiet: mouth } : {}),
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
      turn: now.turn,
      cake: now.cake,
      eaten: { near, into: inMouth(t, bite), open, fed },
    } satisfies HeldSpoon,
  };
}
