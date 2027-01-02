/** Shot 17: "No idea. Come closer!" It leans out to us, mitts together under its
 *  chin, and the tip of its tail begins to turn, faster and faster. It doesn't
 *  look at it. We do. */
import { alive, blinks } from "../../../engine/acting";
import { arm, both, FRONT, turning } from "../../../engine/arm-poses";
import { clamp, ease, mix } from "../../../engine/time";
import { bows, tilts } from "../../ep2/cast/leaning";
import { TIP_TURNS } from "../plan/moments";
import { steadily, wagging } from "../props/coil-moves";
import type { CoilTail } from "../props/coil-tail";
import { caughtOn, CURIOUS, withLongTail } from "../props/long-tail";
import { spinning } from "../props/tail-spin";
import { FACING_EYE } from "../roof-map";
import { facing } from "../roof/views";
import { TOO_FRIENDLY } from "../shots/too-friendly";
import { shotOf, type Clip } from "./clip";
import { lineIn, saying } from "./lines";

const LINE = lineIn(17, "ep3-08-coilemur"),
  COME_AT = LINE.at + 1.46;
/** How many units the picture is wide, and how far its middle is left of
 *  Coilemur: all of the tail stays in it. */
const WIDE = { from: 1.9, to: 1.5 } as const,
  BESIDE = { from: 0.12, to: 0.17 } as const,
  /** Its eyes stay at this height of the picture while all else grows. */
  EYES = { up: 0.76, y: 860 } as const,
  GOES_IN = [0.2, 2.35] as const;
const FRAME_WIDE = 1080;
/** The head tilts with "No idea", and a little more with "Come closer". */
const TILT = [
  [0.25, 0.75, 7],
  [1.45, 2.3, 3],
] as const;
/** Together under its chin. (Bent any further, the elbows come to a point.) */
const UNDER_CHIN = { upper: 31, fore: -120 } as const;
/** How often its tip goes round in a second, at first and at the end. */
const TURNS = { slow: 0.6, fast: 4.2 } as const;

/** It stands as a question mark on "No idea"; then its tip goes round. */
function tailAt(t: number): CoilTail {
  const { from, full } = TIP_TURNS,
    since = clamp(t - from, 0, full - from),
    turned =
      TURNS.slow * since +
      ((TURNS.fast - TURNS.slow) * since ** 2) / (2 * (full - from)) +
      TURNS.fast * Math.max(0, t - full);
  return spinning(
    wagging(CURIOUS, steadily({ far: 4, pace: 0.45 }), t),
    turned,
    ease(t, from, from + 0.7),
  );
}

export const COME_CLOSER: Clip = {
  shot: shotOf(TOO_FRIENDLY, 17),
  seconds: 3.1,
  moves(t, { who: [coilemur] }, { metal }) {
    const { x, y } = coilemur.at,
      near = ease(t, ...GOES_IN),
      wide = mix(WIDE.from, WIDE.to, near),
      a = (FRAME_WIDE * (FACING_EYE.up - EYES.up)) / wide,
      tilt = TILT.reduce((sum, [a, b, by]) => sum + by * ease(t, a, b), 0),
      leans = ease(t, COME_AT - 0.15, COME_AT + 0.4);
    return {
      lens: facing(x - mix(BESIDE.from, BESIDE.to, near), wide, {
        ...{ y, horizon: EYES.y - a },
      }),
      who: [
        {
          ...{ ...coilemur, says: undefined },
          ...withLongTail(tailAt(t), caughtOn(metal)),
          mouth: saying(LINE, t, "shut" as const),
          arms: turning(
            both(FRONT.belly),
            [
              { ...arm("armL", UNDER_CHIN), layer: "over" },
              { ...arm("armR", UNDER_CHIN), layer: "over" },
            ],
            leans,
          ),
          act(s) {
            alive(s, t, 2.1, 0.8);
            tilts(s, tilt);
            // (Out to us from its hips, its head nearer than its feet.)
            bows(s, 4 * leans);
            const size = 1 + 0.045 * leans;
            s.p.head.scaleX *= size;
            s.p.head.scaleY *= size;
            s.shut(blinks(t, [0.95], 0.18));
          },
        },
      ],
    };
  },
};
