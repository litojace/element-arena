/** Every shot that is staged so far, in the film's order. */
import { EIGHT_ARMS } from "./eight-arms";
import { LAST_DOOR } from "./last-door";
import { SHORE } from "./shore";
import type { LakeShot } from "./shot";

export const LAKE_SHOTS: readonly LakeShot[] = [
  ...SHORE,
  ...EIGHT_ARMS,
  ...LAST_DOOR,
];
/** Shot 2 is the series' name, stamped: no scene. */
export const NAME_SHOT = "02";
