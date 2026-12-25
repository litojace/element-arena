import type { Redesign } from "../registry";
import {
  castHandsOf,
  freePawOf,
  seatsOf,
  shouldersOf,
  wristsOf,
  type ArmRest,
} from "./arm-rest";
import { jointsOf, UNDER_SHOULDER, type Roots } from "./joints";
import type { Motion } from "./limb-motion";

/**
 * What the rig needs to know of a champion whose arms rest as `rest`
 * (arm-poses.ts): how they move, where they join the body, where a skin's
 * small things sit in the paw, and where a cast's light starts. The far arm
 * joins where it is drawn, if it shows in profile.
 */
export const ownArms = (
  rest: ArmRest,
  motion: Motion,
  roots: Roots = {},
): Partial<Redesign> => ({
  ...motion,
  armsUnder: true,
  pivots: jointsOf({
    arm: UNDER_SHOULDER,
    ...roots,
    side: {
      ...roots.side,
      ...(rest.far && { farArm: [rest.far.spine[0][0], rest.far.spine[0][1]] }),
    },
  }),
  armSeat: seatsOf(rest),
  freePaw: freePawOf(rest),
  wrists: wristsOf(rest),
  shoulders: shouldersOf(rest),
  castHand: castHandsOf(rest),
});
