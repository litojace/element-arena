/** Shot 23: Coilemur thinks for two beats, quite still: only its tail's tip taps.
 *  Then its whole face lights up, and on "FOREVER!" it goes through all of it:
 *  the knees, the arms, the ears, and the tail, with Voltkit on it. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, turning } from "../../../engine/arm-poses";
import { faceAt, type FaceMark } from "../../../engine/faces";
import { bump, ease, mix } from "../../../engine/time";
import { tilts } from "../../ep2/cast/leaning";
import { HANGS_ON_TAIL, standsAt } from "../shots/hangs-on-tail";
import { shotOf, type Clip } from "./clip";
import { hop } from "./hop";
import { lineIn, saying } from "./lines";
import { idles, stuck } from "./stuck";
import { inWaves, taps } from "./tail-tells";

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

const TAPS = [0.28, 0.76] as const;
/** From its knees up, one after the other. */
const KNEES = FOREVER - 0.1,
  ARMS = FOREVER + 0.02,
  EARS = FOREVER + 0.12;
export const FOREVER_WAVES = { far: 15, pace: 1.7 } as const;
const tailAt = (t: number) =>
  t < LIGHTS_UP
    ? taps(t, TAPS)
    : inWaves(t, { ...FOREVER_WAVES, from: FOREVER + 0.16 });
/** Nearer, as it thinks. */
const COMES_NEARER = { at: [8.32, 8.42], wide: [2.5, 2.25] } as const;

export const STAYS_FOREVER: Clip = {
  shot: shotOf(HANGS_ON_TAIL, 23),
  seconds: 4.4,
  faces: {
    coilemur: LOOKS,
    voltkit: [{ from: 0, mood: "worried", gaze: "up-right" }],
  },
  moves(t, _, { metal }) {
    const { face, shut } = faceAt(t, LOOKS),
      nearer = ease(t, 0, LIGHTS_UP),
      lights = ease(t, LIGHTS_UP, LIGHTS_UP + 0.22),
      ducks = hop(t, LIGHTS_UP - 0.2, LIGHTS_UP + 0.05),
      gathers = bump(t, KNEES - 0.12, KNEES + 0.1),
      forever = ease(t, KNEES, KNEES + 0.2),
      arms = ease(t, ARMS, ARMS + 0.22),
      rocks = forever * Math.sin((t - FOREVER) * 7);
    return {
      lens: standsAt(
        mix(...COMES_NEARER.at, nearer),
        mix(...COMES_NEARER.wide, nearer),
        1200,
      ),
      who: stuck(metal, t, {
        ...idles(t),
        tailAt,
        coilemur: {
          gaze: face.gaze,
          mouth: saying(LINE, t, t < LIGHTS_UP ? "flat" : "shut"),
          arms: turning(
            turning(THINKS, both(FRONT.shows), lights),
            both(FRONT.up),
            arms,
          ),
          act(s) {
            alive(s, t, 2.1, t < LIGHTS_UP ? 0.5 : 0.8);
            tilts(s, 6 * (1 - lights) * ease(t, 0.1, 0.5) + 2 * rocks);
            const long =
              0.05 * hop(t, LIGHTS_UP, LIGHTS_UP + 0.4) -
              0.05 * (ducks + gathers) +
              0.03 * forever;
            s.squash(1 - 0.7 * long, 1 + long);
            s.move(0, -4 * bump(t, KNEES + 0.1, KNEES + 0.4));
            s.p.ears.y -= 2.4 * bump(t, EARS, EARS + 0.3);
            s.shut(Math.max(shut, blinks(t, [2.6])));
          },
        },
        voltkit: {
          // (Up at what taps over its head; then at whoever says that.)
          mouth: t < FOREVER ? "flat" : "agape",
          gaze: t < TAPS[0] || t > 1.1 ? "right" : "up-right",
          act(s) {
            tilts(s, 5 - 4 * ease(t, FOREVER, FOREVER + 0.3));
            s.shut(blinks(t, [1.12, 2.3], 0.2));
          },
        },
      }),
    };
  },
};
