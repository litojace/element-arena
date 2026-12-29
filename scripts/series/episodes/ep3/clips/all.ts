/** Every shot that moves, in the film's order. */
import type { Clip } from "./clip";
import { COME_CLOSER } from "./come-closer";
import { STAYS_FOREVER } from "./forever";
import { GOODBYE } from "./goodbye";
import { STUCK } from "./stuck";

export const CLIPS: readonly Clip[] = [
  COME_CLOSER,
  ...STUCK,
  STAYS_FOREVER,
  GOODBYE,
].sort((a, b) => a.shot.shot - b.shot.shot);
