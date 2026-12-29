/** The words that come on the last picture, and their sounds: on shot 64's own
 *  clock. Read by the picture and by the sound. */
import { endCards } from "../../../engine/end-cards";
import { timedShots } from "../plan/timed";

export const LAST_SHOT = 64;
/** Over the oven's glass: the eye, the 8 and the label stay clear. */
const Y = 372;
export const THE_END = endCards(
  {
    asks: { text: "Did you see it?", at: 0.5 },
    no: { text: "Not the ink.", at: 1.35 },
    goesOn: { text: "PART 3 →", at: 2.15 },
  },
  timedShots()[LAST_SHOT - 1].lasts,
  Y,
);
