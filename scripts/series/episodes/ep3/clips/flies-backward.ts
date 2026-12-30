/** Shot 1, the cold open: it runs, the wire is taut, and back it comes, on to
 *  the tail. "You're back!" */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, turning } from "../../../engine/arm-poses";
import { bump, ease, mix, swings } from "../../../engine/time";
import { leansBack, tilts } from "../../ep2/cast/leaning";
import { coilTail, stuckOn } from "../props/coil-tail";
import { liveWire, wireLight } from "../props/live-wire";
import { RUNS, strideAt } from "../plan/gallop-lands";
import { facing } from "../roof/views";
import {
  CATCHES,
  FLIES_BACKWARD,
  onIt,
  TRAILING,
  UNDER_THE_WORDS,
  WIRE,
  Y,
} from "../shots/flies-backward";
import type { Clip } from "./clip";
import { gallop } from "./gallop";
import { lineIn, saying } from "./lines";
import { swungTail } from "./swinging";

const YOU_ARE_BACK = lineIn(1, "ep3-01-coilemur");
/** Running on the spot, yanked, caught. */
const YANKED = 0.42,
  CAUGHT = 0.98,
  RUNS_AT = -1.14,
  CAUGHT_AT = { x: -0.32, up: 0.26 } as const,
  FLIES_HIGH = 0.4;

export const COLD_OPEN: Clip = {
  shot: FLIES_BACKWARD,
  seconds: 3,
  faces: {
    coilemur: [
      { from: 0, mood: "happy", gaze: "left" },
      { from: 0, mood: "normal", gaze: "left" },
    ],
  },
  moves(t, { who: [voltkit, coilemur] }, { metal }) {
    const flown = Math.min(1, Math.max(0, (t - YANKED) / (CAUGHT - YANKED))),
      runs = t < YANKED,
      { legs, up: leaps } = gallop(strideAt(RUNS.coldOpen, t)),
      gives = swings(t, CAUGHT, 11, 3.2),
      x = mix(RUNS_AT, CAUGHT_AT.x, flown ** 1.3) + 0.08 * gives,
      up = runs
        ? 0.6 * leaps
        : CAUGHT_AT.up * flown +
          FLIES_HIGH * 4 * flown * (1 - flown) * 0.7 -
          0.05 * gives,
      follows = ease(t, 0.35, 1.25),
      tail = swungTail(CATCHES, { right: 0.07 * gives, up: -0.05 * gives });
    const wire = [
      { ...WIRE[0], x: WIRE[0].x + 0.05 * gives },
      { x: x + 0.09, y: Y, up: up + 0.16 },
    ] as const;
    const taut = flown < 0.9;
    return {
      lens: facing(
        mix(-0.35, -0.2, follows),
        mix(3.6, 3.5, follows),
        UNDER_THE_WORDS,
      ),
      things: taut ? [liveWire(...wire, 2, t)] : [],
      lights: taut ? [wireLight(...wire)] : [],
      who: [
        {
          ...voltkit,
          at: { x, y: Y, up },
          // Before the tail it would hide what has caught it.
          layer: -1,
          tilt: runs ? -5 : mix(6, 14, flown) + 8 * gives,
          mouth: t < CAUGHT + 0.25 ? "agape" : "small",
          legs: runs ? legs : TRAILING,
          act(s) {
            leansBack(s, runs ? -8 : 5 * flown);
            s.shut(blinks(t, [1.5, 2.6]));
          },
        },
        {
          ...{ ...coilemur, says: undefined },
          behind: [coilTail(tail), stuckOn(tail, onIt(metal))],
          mouth: saying(YOU_ARE_BACK, t, "open" as const, "happy"),
          mood: t < CAUGHT ? "normal" : "happy",
          arms: turning(
            both(FRONT.up),
            both(FRONT.shows),
            ease(t, CAUGHT + 0.1, CAUGHT + 0.4),
          ),
          act(s) {
            alive(s, t, 2.4, 0.8);
            tilts(s, -5 * ease(t, 1.3, 1.7));
            s.move(0, -3 * bump(t, CAUGHT + 0.15, CAUGHT + 0.45));
          },
        },
      ],
    };
  },
};
