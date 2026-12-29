/** The shots that are staged, in the film's order. */
import { ASLEEP_ON_TAIL } from "./asleep-on-tail";
import { FLIES_BACKWARD } from "./flies-backward";
import { FORTY_FLOORS } from "./forty-floors";
import { GHOST_COCOA } from "./ghost-cocoa";
import { HANGS_ON_TAIL } from "./hangs-on-tail";
import { KEYHOLE } from "./keyhole";
import type { RoofShot } from "./shot";
import { TOO_FRIENDLY } from "./too-friendly";
import { VISITORS } from "./visitors";

const ROOF_SHOTS_BY_SCENE: readonly RoofShot[] = [
  FLIES_BACKWARD,
  ...FORTY_FLOORS,
  KEYHOLE,
  ...VISITORS,
  ...HANGS_ON_TAIL,
  ...TOO_FRIENDLY,
  GHOST_COCOA,
  ASLEEP_ON_TAIL,
];
export const ROOF_SHOTS = [...ROOF_SHOTS_BY_SCENE].sort(
  (a, b) => a.shot - b.shot,
);
