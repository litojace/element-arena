/** The words that come on the last picture, and their sounds: on shot 62's own
 *  clock. Read by the picture and by the sound. */
import { endCards } from "../../../engine/end-cards";
import { cutShot } from "../plan/cut";

export const LAST_SHOT = "62";
/** Over the arms on the pipe, which are to be counted. */
const Y = 350;
/** The first two stand 1.7 s fully lit, not counting their fades. */
export const THE_END = endCards(
  {
    asks: { text: "Did you see it?", at: 0.93 },
    no: { text: "Count again.", at: 2.945 },
    goesOn: { text: "PART 4 →", at: 4.96 },
  },
  cutShot(LAST_SHOT).lasts,
  Y,
);
