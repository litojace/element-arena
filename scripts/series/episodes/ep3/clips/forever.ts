/** Shot 23: Coilemur thinks for two beats, then its whole face lights up. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, turning } from "../../../engine/arm-poses";
import { faceAt, type FaceMark } from "../../../engine/faces";
import { bump, ease } from "../../../engine/time";
import { tilts } from "../../ep2/cast/leaning";
import { TOO_FRIENDLY } from "../shots/too-friendly";
import { shotOf, type Clip } from "./clip";
import { lineAt, saying } from "./lines";

const LINE = lineAt("ep3-13-coilemur", 1.45);
/** Two beats, the light in its face, and "FOREVER". */
const LIGHTS_UP = 1.25,
  FOREVER = 3.26;
const LOOKS: readonly FaceMark[] = [
  { from: 0, mood: "normal", gaze: "up-right" },
  { from: 0.72, mood: "normal", gaze: "up-left" },
  { from: LIGHTS_UP, mood: "normal" },
];
const THINKS = both(FRONT.belly);

export const STAYS_FOREVER: Clip = {
  shot: shotOf(TOO_FRIENDLY, 23),
  seconds: 4.4,
  faces: { coilemur: LOOKS },
  moves(t, { who }) {
    const { face, shut } = faceAt(t, LOOKS),
      lights = ease(t, LIGHTS_UP, LIGHTS_UP + 0.22),
      ducks = bump(t, LIGHTS_UP - 0.2, LIGHTS_UP + 0.05),
      forever = ease(t, FOREVER, FOREVER + 0.25),
      shakes = forever * Math.sin((t - FOREVER) * 26);
    return {
      who: [
        {
          ...{ ...who[0], says: undefined, gaze: face.gaze },
          mouth: saying(LINE, t, t < LIGHTS_UP ? "flat" : "shut"),
          arms: turning(
            turning(THINKS, both(FRONT.shows), lights),
            both(FRONT.startled),
            forever,
          ),
          act(s) {
            alive(s, t, 2.1, 0.8);
            tilts(s, 6 * (1 - lights) * ease(t, 0.1, 0.5) + 0.8 * shakes);
            const long =
              0.05 * bump(t, LIGHTS_UP, LIGHTS_UP + 0.4) -
              0.05 * ducks +
              0.03 * forever;
            s.squash(1 - 0.7 * long, 1 + long);
            s.shut(Math.max(shut, blinks(t, [2.6])));
            s.p.tail.rotation +=
              (0.04 + 0.12 * lights) * Math.sin(t * (3 + 6 * lights));
          },
        },
      ],
    };
  },
};
