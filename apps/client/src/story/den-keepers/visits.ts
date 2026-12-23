/**
 * One in the air calls on a friend: up to it, a word, and home again. The
 * stage may change in the middle of it, and then it is at its own place at
 * once (`reseat`): the visit is over wherever it had got to, or it would fly
 * home from where it no longer is.
 */
import type { Call } from "./minds/flights";
import { rideOf } from "./moves/ride";
import type { Puppet } from "./puppet";
import type { Slot } from "./rooms/slots";
import type { Way } from "./faces";

/** How long it stays, unless the two of them have something longer on. */
const HELLO_MS = 2200;

/** Its own place, and the only way it may look there. */
export interface Home {
  at: Slot;
  looks?: Way;
}
export interface Visit {
  call: Call;
  /** Read as it sets out for it: the stage may have changed by then. */
  home: () => Home;
  /** What passes between them, once it is there and still there. */
  greets: (isStillThere: () => boolean) => Promise<void>;
  /** How long it stays, ms. */
  stays?: number;
}

/** True once it is home again, false when the visit was called off. */
export async function visits(
  caller: Puppet,
  { call, home, greets, stays = HELLO_MS }: Visit,
): Promise<boolean> {
  const { id, there, back } = call;
  if (!(await caller.callsBy(rideOf(id, [there]), home().at))) return false;
  const isStillThere = caller.untilMoved();
  await greets(isStillThere);
  if (!isStillThere() || !(await caller.stays(stays))) return false;
  const { at, looks } = home();
  return caller.travel(rideOf(id, [back]), at, looks);
}
