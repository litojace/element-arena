/** Which parts of a rig are drawn while a prop stands in for the rest. */
import type { Part } from "../../../apps/client/src/animation/assets";

export const ALL_PARTS: readonly Part[] = [
  ...(["body", "head", "eyes", "ears", "earFar", "flame"] as const),
  ...(["hat", "tail", "wings", "legL", "legR", "armL", "armR"] as const),
];
/** What sticks out of a wound tail (props/tail-ball.ts). */
export const OUT_OF_THE_BALL: readonly Part[] = ["earFar", "legL", "legR"];
