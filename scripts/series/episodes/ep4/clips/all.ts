/** Every shot that moves so far, in the film's order. Shot 2 is the series'
 *  name (clip-page.ts). */
import type { AnyClip } from "./clip";
import { EIGHT_ARMS_CLIPS } from "./eight-arms";
import { FIRST_STEPS_CLIPS } from "./first-steps";
import { FROM_BELOW_CLIPS } from "./from-below";
import { CHALK_CLIPS, GOOD_MORNING_CLIPS } from "./good-morning";
import { LAST_DOOR_CLIPS } from "./last-door";
import { RACE_CLIPS } from "./the-race";
import { DARK_MIDDLE_CLIPS } from "./dark-middle";
import { NEVER_SAY_NO_CLIPS } from "./never-say-no";
import { SCARED_TOGETHER_CLIPS } from "./scared-together";
import { WHAT_IF_COLD_CLIPS } from "./what-if-cold";

export const CLIPS: readonly AnyClip[] = [
  ...FIRST_STEPS_CLIPS,
  ...EIGHT_ARMS_CLIPS,
  ...LAST_DOOR_CLIPS,
  ...WHAT_IF_COLD_CLIPS,
  ...RACE_CLIPS,
  ...DARK_MIDDLE_CLIPS,
  ...NEVER_SAY_NO_CLIPS,
  ...SCARED_TOGETHER_CLIPS,
  ...FROM_BELOW_CLIPS,
  ...CHALK_CLIPS,
  ...GOOD_MORNING_CLIPS,
];
