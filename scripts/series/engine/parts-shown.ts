/** Which parts of a rig are drawn while a prop stands in for the rest. */
import { parts, type Part } from "../../../apps/client/src/animation/assets";

/** All the game has: a list of our own once left out Voltkit's scarf. */
export const ALL_PARTS: readonly Part[] = parts;
/** What sticks out of a wound tail (props/tail-ball.ts). */
export const OUT_OF_THE_BALL: readonly Part[] = ["earFar", "legL", "legR"];
