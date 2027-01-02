// Fawnfare down on the ground, its legs folded under it, and its head bowed:
// parts of a pose that several of its moves share.
import type { Stage, View } from "./anatomy";
import { BODY_PLANS } from "./body-plan";
import { deg, type Pose } from "./pose";

/** A folded foreleg's hoof, its sole up behind it (degrees). */
const FOLDED_UNDER = 150;
/** How far down it lies: its haunch and its chest on the ground. */
const LIES_AT = 22.5;
/** Down on the ground, its legs folded under it. */
export function lie(pose: Pose, stage: Stage) {
  const { fore } = BODY_PLANS[stage];
  // A longer leg stands it higher, and it lies down as low.
  const down = LIES_AT + (fore.top.h - BODY_PLANS.newborn.fore.top.h);
  pose.body.h -= down;
  pose.body.sx *= 1.03;
  // The knees forward on the ground, the hooves back under the chest; the
  // hocks back, the hind hooves forward under the belly.
  const knees = { h: -0.9, out: 0, toe: deg(FOLDED_UNDER) },
    hocks = { h: -0.9, out: 2, toe: -deg(82) };
  pose.legs.foreL = { ...knees, f: -1 };
  pose.legs.foreR = { ...knees, f: -0.2 };
  pose.legs.hindL = { ...hocks, f: 4.9 };
  pose.legs.hindR = { ...hocks, f: 4.2 };
  pose.tail -= deg(24);
}

/** How much higher its head is on its knees, seen from in front. */
const ON_ITS_KNEES = 9;
/** Its chin on the ground before it, its neck drawn out by `long`. */
export function chinDown(pose: Pose, view: View, long: number) {
  pose.neck.turn += deg(84);
  pose.neck.long = long;
  bow(pose, view, deg(2));
  // From the side, down till its chin rests: more with its neck stretched.
  if (view === "left") pose.head.dy += 0.8 + 5.2 * long;
  // From in front its chin is on its knees, which show under it: flat on the
  // ground its head hid all the rest, and looked like a head with no body.
  if (view === "down") pose.head.dy -= ON_ITS_KNEES;
}

/** Its head bowed by `angle`: its nose down from the side, from in front and
 *  from behind the whole head lower, never rolled over. */
export function bow(pose: Pose, view: View, angle: number) {
  if (view === "left") pose.head.rot -= angle;
  else pose.head.dy += BOWED * Math.sin(angle);
}
/** How far its head comes down seen from in front, bowed right over. */
const BOWED = 12;
