/** Every shot that moves, in the film's order. */
import type { Clip } from "./clip";
import { COME_CLOSER } from "./come-closer";
import { STAYS_FOREVER } from "./forever";
import { GOODBYE } from "./goodbye";
import { BADGE_CLINKS } from "./badge-clinks";
import { SINKS_WITH_THE_7, THE_FREEZE } from "./count-again";
import { INK_CREEPS } from "./ink-creeps";
import { A_VISITOR } from "./a-visitor";
import { HIDES_BEHIND_PIPE } from "./hides-behind-pipe";
import { PALM_UP } from "./palm-up";
import { STUCK } from "./stuck";

export const CLIPS: readonly Clip[] = [
  COME_CLOSER,
  ...STUCK,
  STAYS_FOREVER,
  GOODBYE,
  BADGE_CLINKS,
  INK_CREEPS,
  PALM_UP,
  A_VISITOR,
  HIDES_BEHIND_PIPE,
  SINKS_WITH_THE_7,
  THE_FREEZE,
].sort((a, b) => a.shot.shot - b.shot.shot);
