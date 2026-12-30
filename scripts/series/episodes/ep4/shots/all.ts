/** Every shot that is staged so far, in the film's order. */
import { EIGHT_ARMS } from "./eight-arms";
import { LAST_DOOR } from "./last-door";
import { NEVER_SAY_NO } from "./never-say-no";
import { FROM_BELOW } from "./from-below";
import { GOOD_MORNING } from "./good-morning";
import { SCARED_TOGETHER } from "./scared-together";
import { SHORE } from "./shore";
import { FROM_ABOVE } from "./from-above";
import type { AnyShot } from "./shot";
import { STOPPED_TRYING } from "./stopped-trying";
import { THE_RACE } from "./the-race";
import { WHAT_IF_COLD } from "./what-if-cold";

export const LAKE_SHOTS: readonly AnyShot[] = [
  ...SHORE,
  ...EIGHT_ARMS,
  ...LAST_DOOR,
  ...WHAT_IF_COLD,
  ...THE_RACE,
  FROM_ABOVE,
  ...STOPPED_TRYING,
  ...NEVER_SAY_NO,
  ...SCARED_TOGETHER,
  ...FROM_BELOW,
  ...GOOD_MORNING,
];
/** Shot 2 is the series' name, stamped: no scene. */
export const NAME_SHOT = "02";
