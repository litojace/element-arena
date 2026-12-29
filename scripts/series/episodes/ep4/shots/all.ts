/** Every shot that is staged so far, in the film's order. */
import { EIGHT_ARMS } from "./eight-arms";
import { LAST_DOOR } from "./last-door";
import { SHORE } from "./shore";
import type { LakeShot } from "./shot";
import { WHAT_IF_COLD } from "./what-if-cold";

export const LAKE_SHOTS: readonly LakeShot[] = [
  ...SHORE,
  ...EIGHT_ARMS,
  ...LAST_DOOR,
  ...WHAT_IF_COLD,
];
/** Shot 2 is the series' name, stamped: no scene. */
export const NAME_SHOT = "02";
