/** Shot 16: Pyranda has watched each thing go to that tail, and swallows. */
import { alive, blinks } from "../../../engine/acting";
import { faceAt, type FaceMark } from "../../../engine/faces";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump } from "../../../engine/time";
import { tilts } from "../../ep2/cast/leaning";
import { TOO_FRIENDLY } from "../shots/too-friendly";
import { shotOf, type Clip } from "./clip";
import { lineIn, saying } from "./lines";

const WHY = lineIn(16, "ep3-07-pyranda"),
  SWALLOWS_AT = 1.12;
const LOOKS: readonly FaceMark[] = [
  { from: 0, mood: "worried", gaze: "right" },
  { from: 0.32, mood: "worried", gaze: "down-right" },
  { from: 0.62, mood: "worried", gaze: "right" },
  { from: 2.55, mood: "worried" },
  { from: 3.2, mood: "worried", gaze: "right" },
];
export const WHY_NOBODY_STAYS: Clip = {
  shot: shotOf(TOO_FRIENDLY, 16),
  seconds: 3.6,
  faces: { pyranda: LOOKS },
  moves(t, { who: [pyranda, voltkit, mossloth] }) {
    const { face, shut } = faceAt(t, LOOKS),
      gulp = bump(t, SWALLOWS_AT, SWALLOWS_AT + 0.36);
    return {
      who: [
        {
          ...{ ...pyranda, says: undefined, mood: face.mood, gaze: face.gaze },
          mouth: saying(WHY, t, "small" as const, "worried"),
          tail: swaying(TAILS.low, t, 5),
          turned: { ears: 0.4 + 0.18 * gulp },
          act(s) {
            alive(s, t, 4, 0.8);
            s.p.head.y += 2.4 * gulp;
            s.squash(1 + 0.02 * gulp, 1 - 0.03 * gulp);
            tilts(s, 5 * bump(t, 1.5, 3.5));
            s.shut(Math.max(shut, blinks(t, [SWALLOWS_AT + 0.04], 0.26)));
          },
        },
        {
          ...voltkit,
          act(s) {
            alive(s, t, 3.2, 0.8);
            tilts(s, 3 * Math.sin(t * 3.6));
          },
        },
        { ...mossloth, act: (s) => alive(s, t, 1.1, 1) },
      ],
    };
  },
};
