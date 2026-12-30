/** Shot 5: Pyranda beside the open stairs. It listens down into the black, ears
 *  up; it turns to it as it asks; something drips, and it backs away. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, SIDE } from "../../../engine/arm-poses";
import type { TailPose } from "../../../engine/tail-chain";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, ease, mix } from "../../../engine/time";
import { bows, leansBack, tilts } from "../../ep2/cast/leaning";
import { FORTY_FLOORS } from "../shots/forty-floors";
import { shotOf, type Clip } from "./clip";
import { lineIn, saying } from "./lines";

const TURN = Math.PI * 2;
/** Its take begins with 1.4 s of panting. */
const DID_IT_FOLLOW_US = lineIn(5, "ep3-n1-pyranda-follow"),
  TURNS_AT = 1.5,
  /** The sound script's drip. */
  DRIP_AT = 3.5,
  BACKS = [DRIP_AT + 0.1, DRIP_AT + 0.45] as const,
  BACK_BY = 0.09;
/** Ears, in radians: from behind each to its own side, tired and up to hear;
 *  from the side both back on the head, folded. */
const EARS = { tired: 0.34, listen: -0.12, folded: 0.5 } as const;
/** From behind its tail stands close to it, clear of the open door's edge. */
const CLOSE_BY: TailPose = { bends: [-14, 24, 64, 88, 100] };

export const DOWN_THE_STAIRS: Clip = {
  shot: shotOf(FORTY_FLOORS, 5),
  seconds: 4,
  faces: {
    pyranda: [
      { from: 0, mood: "worried", gaze: "left" },
      { from: DRIP_AT, mood: "surprised", gaze: "left" },
    ],
  },
  moves(t, { who: [pyranda, voltkit] }) {
    const turned = t >= TURNS_AT,
      hears = ease(t, 0.35, 0.65),
      afraid = ease(t, DRIP_AT + 0.05, DRIP_AT + 0.3),
      back = ease(t, ...BACKS),
      pants = (1 - 0.8 * hears) * Math.sin(TURN * 1.8 * t);
    return {
      who: [
        {
          ...pyranda,
          facing: turned ? "left" : "up",
          at: { ...pyranda.at, x: pyranda.at.x + BACK_BY * back },
          // (From behind no face shows.)
          mood: !turned ? "normal" : t >= DRIP_AT ? "surprised" : "worried",
          gaze: turned ? "left" : undefined,
          mouth: turned
            ? saying(DID_IT_FOLLOW_US, t, "small" as const, "worried")
            : undefined,
          arms: turned ? both(SIDE.farHangs, SIDE.hangs) : both(FRONT.belly),
          tail: swaying(turned ? TAILS.low : CLOSE_BY, t, 4 * (1 - afraid)),
          glows: mix(1, 0.55, afraid),
          turned: turned
            ? undefined
            : { ears: mix(EARS.tired, EARS.listen, hears) },
          act(s) {
            s.p.head.y += 1.4 * pants;
            s.squash(1 - 0.014 * pants, 1 + 0.022 * pants);
            // It turns on a small hop, and leans in to look.
            s.move(0, -3 * bump(t, TURNS_AT - 0.1, TURNS_AT + 0.14));
            s.move(0, -2.2 * bump(t, ...BACKS));
            if (turned) {
              s.p.ears.rotation += EARS.folded * afraid;
              const looks = ease(t, 1.8, 2.4) * (1 - afraid);
              leansBack(s, -7 * looks + 7 * afraid);
              bows(s, 6 * looks - 5 * afraid);
            } else tilts(s, -9 * hears);
            s.shut(blinks(t, [TURNS_AT - 0.08, 3.2]));
          },
        },
        {
          ...voltkit,
          tail: swaying(TAILS.pleased, t * 1.6, 6),
          act(s) {
            alive(s, t, 3.2, 0.8);
            s.shut(blinks(t, [0.9, 3]));
          },
        },
      ],
    };
  },
};
