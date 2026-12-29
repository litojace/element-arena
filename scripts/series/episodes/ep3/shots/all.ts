/** The shots that are staged, in the film's order. */
import { ASLEEP_ON_TAIL } from "./asleep-on-tail";
import { FLIES_BACKWARD } from "./flies-backward";
import { GHOST_COCOA } from "./ghost-cocoa";
import { HANGS_ON_TAIL } from "./hangs-on-tail";
import { KEYHOLE } from "./keyhole";
import type { RoofShot } from "./shot";

export const ROOF_SHOTS: readonly RoofShot[] = [
  FLIES_BACKWARD,
  KEYHOLE,
  HANGS_ON_TAIL,
  GHOST_COCOA,
  ASLEEP_ON_TAIL,
];
