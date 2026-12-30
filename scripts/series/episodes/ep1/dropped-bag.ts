/** Pyranda's bag, where he let go of it in the dark: on the rug, before him and
 *  to the right, in every picture of him there. */
import { HUGGED } from "../../engine/holding";
import type { Placed } from "../../engine/stage";

const FROM_HIM = 60,
  ON_RUG = 627;
export const bagBeside = (x: number, aside = FROM_HIM): Placed["holds"] => ({
  ...{ what: "chestnuts", ...HUGGED.side },
  rests: { x: x + aside, y: ON_RUG },
});
