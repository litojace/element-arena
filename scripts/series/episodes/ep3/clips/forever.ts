/** Shot 23: Coilemur thinks for two beats, then its whole face lights up. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, turning } from "../../../engine/arm-poses";
import { faceAt, type FaceMark } from "../../../engine/faces";
import { ease } from "../../../engine/time";
import { tilts } from "../../ep2/cast/leaning";
import { HANGS_ON_TAIL } from "../shots/hangs-on-tail";
import { shotOf, type Clip } from "./clip";
import { hop } from "./hop";
import { lineIn, saying } from "./lines";
import { idles, stuck } from "./stuck";

const LINE = lineIn(23, "ep3-13-coilemur");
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
  shot: shotOf(HANGS_ON_TAIL, 23),
  seconds: 4.4,
  faces: { coilemur: LOOKS },
  moves(t, { who }, { metal }) {
    const still = who.find(({ id }) => id === "voltkit")!;
    const { face, shut } = faceAt(t, LOOKS),
      lights = ease(t, LIGHTS_UP, LIGHTS_UP + 0.22),
      ducks = hop(t, LIGHTS_UP - 0.2, LIGHTS_UP + 0.05),
      forever = ease(t, FOREVER, FOREVER + 0.25),
      rocks = forever * Math.sin((t - FOREVER) * 7);
    return {
      who: stuck(metal, t, {
        ...idles(t),
        coilemur: {
          gaze: face.gaze,
          mouth: saying(LINE, t, t < LIGHTS_UP ? "flat" : "shut"),
          arms: turning(
            turning(THINKS, both(FRONT.shows), lights),
            both(FRONT.startled),
            forever,
          ),
          act(s) {
            alive(s, t, 2.1, 0.8);
            tilts(s, 6 * (1 - lights) * ease(t, 0.1, 0.5) + 2 * rocks);
            const long =
              0.05 * hop(t, LIGHTS_UP, LIGHTS_UP + 0.4) -
              0.05 * ducks +
              0.03 * forever;
            s.squash(1 - 0.7 * long, 1 + long);
            s.shut(Math.max(shut, blinks(t, [2.6])));
          },
        },
        voltkit: {
          ...{ at: still.at, mouth: "flat", gaze: "right" },
          act: (s) => tilts(s, 5),
        },
      }),
    };
  },
};
