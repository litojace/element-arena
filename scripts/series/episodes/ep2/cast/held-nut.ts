/** How large a chestnut in a paw of episode 2 is drawn, and where on the paw. */
import { BODY_ART_IN_RIG } from "../../../engine/body-size";
import type { HeldNut } from "../../../engine/arms";
import type { Armed } from "../../../engine/resting";
import { ART_IN_RIG, RIG_TALL } from "../../../engine/rig-size";
import { BONES } from "../../../engine/skeleton";
import { NUT_MIDDLE, NUT_SIZE, nutScale } from "../../../props/nut-size";
import type { Aside } from "./paw-onto";

/** A held nut's `big` is told for a figure this tall (episode 1's treehouse). */
export const NUTS_FOR = 160;
/** The `big` of one that is just as large as those in Pyranda's bag beside it,
 *  measured on both outlines: at 1 it was 1.16 times theirs. */
export const AS_IN_THE_BAG =
  (nutScale(ART_IN_RIG / RIG_TALL) * NUTS_FOR) / NUT_SIZE;

/** The nut's middle from the middle of the paw that holds it, in meters
 *  (props/arms.ts puts its foot there). */
export const nutOnPaw = (
  who: Armed,
  { big, sunk, out = 0 }: HeldNut,
): Aside => ({
  right: out / NUTS_FOR,
  up:
    ((2 * BONES[who].half * BODY_ART_IN_RIG) / RIG_TALL) * (0.5 - sunk) +
    (NUT_MIDDLE * NUT_SIZE * big) / NUTS_FOR,
});
