/** Shot 26b: the tail does what it wants: its tip turns, the stripes run, and the
 *  wire gets shorter. Its owner didn't do that; then it likes it. */
import { alive } from "../../../engine/acting";
import { both, SIDE } from "../../../engine/arm-poses";
import { bump, clamp, ease } from "../../../engine/time";
import { bows } from "../../ep2/cast/leaning";
import { liveWire, wireLight } from "../props/live-wire";
import { CALLS } from "../props/pulling-tail";
import { spotOnTail } from "../props/spot-on-tail";
import { spinning } from "../props/tail-spin";
import { towelInMitts } from "../props/towel-in-mitts";
import { WINDS_IN } from "../plan/moments";
import { COILEMUR } from "../shots/flies-backward";
import { coilemurPulls } from "../shots/hangs-on-tail";
import { WINDS_IN_SHOT } from "../shots/winds-in";
import type { Clip } from "./clip";

const { turns: TURNS, runs: RUNS, smiles: SMILES } = WINDS_IN;
const SPINS_A_SECOND = 3.4,
  /** From standing still to its full speed, in seconds. */
  SPEEDS_UP = 0.3;
/** So many turns since `from`, faster and faster until it is at full speed. */
const turned = (t: number, from: number) => {
  const gone = Math.max(0, t - from),
    slow = Math.min(gone, SPEEDS_UP);
  return SPINS_A_SECOND * (slow ** 2 / (2 * SPEEDS_UP) + gone - slow);
};
/** The wire goes out of the picture on its way to the stairs' door. */
const WIRE = { far: 1.1, lower: 0.34 } as const;

export const WINDS_IN_CLIP: Clip = {
  shot: WINDS_IN_SHOT,
  seconds: 0.9,
  faces: {
    coilemur: [
      { from: 0, mood: "surprised" },
      { from: 0, mood: "happy" },
    ],
  },
  moves(t, _, { metal }) {
    const tail = {
        ...spinning(CALLS, turned(t, TURNS), ease(t, TURNS, TURNS + SPEEDS_UP)),
        runs: turned(t, RUNS),
      },
      tip = spotOnTail(COILEMUR, tail, 1),
      far = { ...tip, x: tip.x - WIRE.far, up: tip.up - WIRE.lower },
      smiles = t >= SMILES,
      // (It has just run here.)
      stops = 1 - ease(t, 0, 0.2);
    return {
      things: [liveWire(far, tip, 1, t)],
      lights: [wireLight(far, tip)],
      who: [
        coilemurPulls(
          metal,
          {
            ...{ facing: "left", at: COILEMUR, gaze: undefined },
            mood: smiles ? "happy" : "surprised",
            mouth: smiles ? "open" : "agape",
            arms: both(SIDE.farHolds, SIDE.holds),
            before: [towelInMitts(-10 * stops)],
            act(s) {
              alive(s, t, 2.1, 0.8);
              bows(s, 5 * stops - 7 * ease(t, TURNS, TURNS + 0.2));
              const glad = bump(t, SMILES - 0.04, SMILES + 0.2);
              s.squash(1 + 0.03 * glad, 1 - 0.04 * glad);
              s.shut(clamp(glad));
            },
          },
          tail,
        ),
      ],
    };
  },
};
