/** The words that come on the last picture, and their sounds: on shot 64's own
 *  clock. Read by the picture and by the sound. */
import { endCards } from "../../../engine/end-cards";
import { theShot } from "../plan/timed";

export const LAST_SHOT = 64;
/** Over the oven's glass: the eye, the 8 and the label stay clear. */
const Y = 350;
export const THE_END = endCards(
  {
    asks: { text: "Did you see it?", at: 0.45 },
    no: { text: "Not the ink.", at: 2.465 },
    goesOn: { text: "PART 3 →", at: 4.465 },
  },
  theShot(LAST_SHOT).lasts,
  Y,
);
