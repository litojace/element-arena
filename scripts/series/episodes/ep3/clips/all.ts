/** Every shot that moves, in the film's order. */
import type { Clip } from "./clip";
import { COME_CLOSER } from "./come-closer";
import { STAYS_FOREVER } from "./forever";
import { GOODBYE } from "./goodbye";
import { HIDES_BEHIND_PIPE } from "./hides-behind-pipe";
import { PALM_UP } from "./palm-up";
import { STUCK } from "./stuck";

export const CLIPS: readonly Clip[] = [
  COME_CLOSER,
  ...STUCK,
  STAYS_FOREVER,
  GOODBYE,
  PALM_UP,
  HIDES_BEHIND_PIPE,
].sort((a, b) => a.shot.shot - b.shot.shot);
