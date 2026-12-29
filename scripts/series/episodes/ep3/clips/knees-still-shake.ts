/** Shot 7: what Pyranda says once it has heard how many floors they climbed. */
import { alive, blinks } from "../../../engine/acting";
import { faceAt, type FaceMark } from "../../../engine/faces";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, ease, unsure } from "../../../engine/time";
import { tilts } from "../../ep2/cast/leaning";
import { FORTY_FLOORS } from "../shots/forty-floors";
import { shotOf, type Clip } from "./clip";
import { lineIn, saying } from "./lines";

const WE_DID = lineIn(7, "ep3-n3-pyranda-we-did");
/** At the stairs behind it, up at Voltkit, down at its own legs, at us. */
const LOOKS: readonly FaceMark[] = [
  { from: 0, mood: "worried", gaze: "left" },
  { from: 0.3, mood: "worried", gaze: "right" },
  { from: 0.62, mood: "worried", gaze: "down" },
  { from: 1.25, mood: "worried" },
];
export const KNEES_STILL_SHAKE: Clip = {
  shot: shotOf(FORTY_FLOORS, 7),
  seconds: 2.4,
  faces: { pyranda: LOOKS },
  moves(t, { who: [pyranda] }) {
    const { face, shut } = faceAt(t, LOOKS),
      sinks = ease(t, 1.7, 2.1);
    return {
      who: [
        {
          ...pyranda,
          ...{ says: undefined, mood: face.mood, gaze: face.gaze },
          mouth: saying(WE_DID, t, "small" as const, "worried"),
          tail: swaying(TAILS.low, t, 4),
          act(s) {
            alive(s, t, 7, 0.9);
            tilts(s, -4 + 6 * bump(t, 0.25, 0.7) + 2 * sinks);
            // (Its knees are still weak: it gives a little, slowly.)
            s.move(0.9 * unsure(t) * (1 - 0.6 * sinks), 0);
            s.p.head.y += 1.6 * sinks;
            s.shut(Math.max(shut, blinks(t, [1.95], 0.2)));
          },
        },
      ],
    };
  },
};
