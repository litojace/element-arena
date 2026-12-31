/** How large a chestnut in a paw of episode 2 is drawn. */
import { ART_IN_RIG, RIG_TALL } from "../../../engine/rig-size";
import { NUT_SIZE } from "../../../props/arms";
import { nutScale } from "../../../props/nut-size";

/** A held nut's `big` is told for a figure this tall (episode 1's treehouse). */
export const NUTS_FOR = 160;
/** The `big` of one that is just as large as those in Pyranda's bag beside it,
 *  measured on both outlines: at 1 it was 1.16 times theirs. */
export const AS_IN_THE_BAG =
  (nutScale(ART_IN_RIG / RIG_TALL) * NUTS_FOR) / NUT_SIZE;
