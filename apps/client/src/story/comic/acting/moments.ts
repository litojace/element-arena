/**
 * When a gesture does what the eye catches, ms from its panel's start, for
 * the champion that makes it: what its sound is timed by (gesture-sounds.ts).
 * All from the gesture's own data, as acts.ts moves it, so a gesture made
 * slower or later is heard slower or later too.
 */
import {
  FACE_MS,
  setsOff,
  swingsFor,
  wayIn,
  type Act,
  type Limb,
} from "./acts";
import { gestureOf } from "./gestures";
import type { Manner } from "./manners";

/** How far of its way a part has come once it is seen to move, and once it
 *  looks as good as there. */
const SEEN = { moves: 0.2, lands: 0.8 } as const;

export interface Moments {
  /** Its head sets off, its new face just there. */
  head: number;
  /** Its body is seen to move: its shoulders go up. */
  body: number;
  /** Its arms are there, or its body if it has no arms. */
  lands: number;
  /** Each bounce of a laugh, each sway of a wave, at its furthest. */
  beats: readonly number[];
}

/** An act's moments; none for one that was so as the panel opened. */
export function momentsOf(act: Act, manner: Manner): Moments | undefined {
  const { at } = act;
  if (at === undefined) return undefined;
  const gesture = gestureOf(act.does),
    { slow } = manner,
    limb: Limb = gesture.front || gesture.side ? "fore" : "body",
    way = wayIn(gesture, manner),
    from = at + setsOff(limb, manner),
    { pulse } = gesture;
  // (A paw sways once it is up; a belly bounces as its gesture comes.)
  const beating = at + setsOff("fore", manner) + (swingsFor(gesture) ? way : 0);
  return {
    head: at + FACE_MS,
    body: at + setsOff("body", manner) + SEEN.moves * way,
    lands: from + SEEN.lands * way,
    beats: Array.from(
      { length: pulse?.times ?? 0 },
      (_, i) => beating + (i + 0.5) * (pulse?.every ?? 0) * slow,
    ),
  };
}
