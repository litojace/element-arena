/** Shot 17: Coilemur tilts its head and the camera goes slowly in, a little too
 *  near. It rests there, and then the tail starts to turn. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT } from "../../../engine/arm-poses";
import { ease, mix } from "../../../engine/time";
import { tilts } from "../../ep2/cast/leaning";
import { FACING_EYE } from "../roof-map";
import { facing } from "../roof/views";
import { TOO_FRIENDLY } from "../shots/too-friendly";
import { shotOf, type Clip } from "./clip";
import { lineAt, saying } from "./lines";

const LINE = lineAt("ep3-08-coilemur", 0.3);
const WIDE = { from: 1.8, to: 1.3 } as const,
  /** Its eyes stay at this height of the picture while all else grows. */
  EYES = { up: 0.76, y: 800 } as const,
  GOES_IN = [0.2, 2.35] as const;
const FRAME_WIDE = 1080;
/** The head tilts with "No idea", and a little more with "Come closer". */
const TILT = [
  [0.25, 0.75, 7],
  [1.45, 2.3, 4],
] as const;
const TAIL_STARTS = 2.45;

export const COME_CLOSER: Clip = {
  shot: shotOf(TOO_FRIENDLY, 17),
  seconds: 3.2,
  moves(t, { who }) {
    const { x, y } = who[0].at,
      wide = mix(WIDE.from, WIDE.to, ease(t, ...GOES_IN)),
      a = (FRAME_WIDE * (FACING_EYE.up - EYES.up)) / wide,
      tilt = TILT.reduce((sum, [a, b, by]) => sum + by * ease(t, a, b), 0),
      turns = Math.max(0, t - TAIL_STARTS);
    return {
      lens: facing(x, wide, { y, horizon: EYES.y - a }),
      who: [
        {
          ...who[0],
          says: undefined,
          mouth: saying(LINE, t, "shut" as const),
          arms: both({
            upper: FRONT.belly.upper,
            fore: FRONT.belly.fore + 4 * Math.sin(t * 2.1),
          }),
          act(s) {
            alive(s, t, 2.1, 0.8);
            tilts(s, tilt);
            // (Leaning in with the camera.)
            const near = 1 + 0.025 * ease(t, 1.3, 2.2);
            s.squash(near, near);
            s.shut(blinks(t, [0.95], 0.18));
            // Slowly at first, each swing wider and faster than the last.
            s.p.tail.rotation +=
              0.05 * Math.sin(t * 2.4) +
              0.75 * turns * Math.sin(turns * (7 + 7 * turns));
          },
        },
      ],
    };
  },
};
