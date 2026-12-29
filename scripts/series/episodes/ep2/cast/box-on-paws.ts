/** The box lifted from below: its bottom edge stays on the two paws. */
import type { Armed } from "../../../engine/resting";
import { BONES, type Bones } from "../../../engine/skeleton";
import { BODY_ART_IN_RIG, RIG_TALL } from "../../../engine/studio";
import { CM } from "../kitchen/surfaces";

const down = (degrees: number) => Math.cos((degrees * Math.PI) / 180);
/** How far a paw is under its shoulder, in cm, seen from the front. */
const pawHangs = (who: Armed, { upper, fore }: Bones) =>
  ((BONES[who].upper * down(upper) + BONES[who].fore * down(fore)) *
    BODY_ART_IN_RIG *
    CM) /
  RIG_TALL;
/** How much higher the paws are in the second pose, and with them the box. */
export const pawsRise = (who: Armed, from: Bones, to: Bones) =>
  pawHangs(who, from) - pawHangs(who, to);
