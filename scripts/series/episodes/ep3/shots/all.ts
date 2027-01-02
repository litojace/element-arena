/** The shots that are staged, in the film's order. */
import { ASLEEP_ON_TAIL } from "./asleep-on-tail";
import { AROUND_THE_FLAME } from "./by-the-flame";
import { IT_SAID_HI_SHOTS } from "./it-said-hi";
import { FLIES_BACKWARD } from "./flies-backward";
import { FORTY_FLOORS } from "./forty-floors";
import { HANGS_ON_TAIL } from "./hangs-on-tail";
import { KEYHOLE } from "./keyhole";
import { RUNS_FOR_IT } from "./runs-for-it";
import { MORNING_SHOTS } from "./morning";
import type { RoofShot } from "./shot";
import { SECOND_VISITOR } from "./second-visitor";
import { SHORT_CIRCUIT } from "./short-circuit";
import { TOO_FRIENDLY } from "./too-friendly";
import { OVER_TO_THE_DOOR } from "./over-to-the-door";
import { UP_THE_LAST_STEPS } from "./up-the-last-steps";
import { WINDS_IN_SHOT } from "./winds-in";
import { WEARS_IRON } from "./wears-iron";
import { VISITORS } from "./visitors";

const ROOF_SHOTS_BY_SCENE: readonly RoofShot[] = [
  FLIES_BACKWARD,
  ...FORTY_FLOORS,
  KEYHOLE,
  ...VISITORS,
  WEARS_IRON,
  ...HANGS_ON_TAIL,
  ...TOO_FRIENDLY,
  ...RUNS_FOR_IT,
  UP_THE_LAST_STEPS,
  OVER_TO_THE_DOOR,
  WINDS_IN_SHOT,
  ...SHORT_CIRCUIT,
  ...AROUND_THE_FLAME,
  ...IT_SAID_HI_SHOTS,
  ASLEEP_ON_TAIL,
  ...MORNING_SHOTS,
  ...SECOND_VISITOR,
];
export const ROOF_SHOTS = [...ROOF_SHOTS_BY_SCENE].sort(
  (a, b) => a.shot - b.shot,
);
