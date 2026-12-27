/** Which parts of a rig are drawn while a prop stands in for the rest. */
import type { Part } from "../../../apps/client/src/animation/assets";

/** All but the arms: reaches (props/reach.ts) are drawn for both. */
export const ARMLESS: readonly Part[] = [
  ...(["body", "head", "eyes", "ears", "earFar", "flame"] as const),
  ...(["hat", "tail", "wings", "legL", "legR"] as const),
];
export const ALL_PARTS: readonly Part[] = [...ARMLESS, "armL", "armR"];
/** One reach is drawn, for its left arm; or for its right. */
export const LEFT_AWAY: readonly Part[] = [...ARMLESS, "armR"];
export const RIGHT_AWAY: readonly Part[] = [...ARMLESS, "armL"];
/** What sticks out of a wound tail (props/tail-ball.ts). */
export const OUT_OF_THE_BALL: readonly Part[] = ["earFar", "legL", "legR"];
