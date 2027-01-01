/** Shots 6 and 8, at the stairs; 3 is in bursts-out.ts, 4 in crawls-out.ts. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, SIDE, turning } from "../../../engine/arm-poses";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix } from "../../../engine/time";
import { bows, leansBack, tilts } from "../../ep2/cast/leaning";
import { FORTY_FLOORS } from "../shots/forty-floors";
import { BURSTS_OUT } from "./bursts-out";
import { shotOf, type Clip } from "./clip";
import { CRAWLS_OUT } from "./crawls-out";
import { lineIn, saying } from "./lines";

const NOBODY_CLIMBS = lineIn(6, "ep3-n2-voltkit-forty"),
  NOBODY_AT = 2.2,
  /** "Up", and each "forty". */
  BEATS_AT = [0.6, 0.98, 3.4] as const;
const NEVER_LOOKS_ROUND: Clip = {
  shot: shotOf(FORTY_FLOORS, 6),
  seconds: 4.7,
  moves(t, { who: [pyranda, voltkit] }) {
    const waves = ease(t, NOBODY_AT - 0.1, NOBODY_AT + 0.25),
      beats = BEATS_AT.reduce(
        (sum, at) => sum + bump(t, at - 0.08, at + 0.26),
        0,
      );
    return {
      who: [
        {
          ...pyranda,
          act(s) {
            alive(s, t, 7, 0.9);
            // Up at Voltkit; it droops at "nobody"; up again.
            bows(s, -8 + 9 * bump(t, 1.5, 2.8));
            s.shut(blinks(t, [1.45, 3.7]));
          },
        },
        {
          ...{ ...voltkit, says: undefined },
          mouth: saying(NOBODY_CLIMBS, t, "open" as const, "happy"),
          tail: swaying(TAILS.pleased, t * 2.2, 8),
          arms: turning(
            both(FRONT.up, FRONT.hip),
            both(FRONT.shows, FRONT.hip),
            waves,
          ),
          act(s) {
            alive(s, t, 3.2, 0.8);
            tilts(s, -4 * bump(t, 0.4, 1.7) + 5 * waves);
            s.move(0, -2.4 * beats);
            s.squash(1 - 0.015 * beats, 1 + 0.02 * beats);
          },
        },
      ],
    };
  },
};

/** The grin stays; the hip goes. */
const HIP_AT = 0.5,
  /** To where the last door is. */
  LOOK_AT = 0.9;
const HIP_SHUTS_IT: Clip = {
  shot: shotOf(FORTY_FLOORS, 8),
  seconds: 1.1,
  moves(t, { who: [voltkit, pyranda] }) {
    const bumps = bump(t, HIP_AT - 0.16, HIP_AT + 0.3),
      looks = t >= LOOK_AT;
    return {
      // (Open as it was, brought round by its back, and shut by the hip.)
      state: {
        stairsDoor:
          mix(1, 0.4, ease(t, 0.05, HIP_AT - 0.1)) *
          (1 - clamp((t - HIP_AT + 0.06) / 0.12)),
      },
      who: [
        {
          ...voltkit,
          ...(looks
            ? {
                facing: "right" as const,
                arms: both(SIDE.farHangs, SIDE.hangs),
              }
            : {}),
          act(s) {
            leansBack(s, 5 * bumps);
            s.move(-5 * bumps, 0);
            tilts(s, 7 * bumps + 2 * Math.sin(t * 7));
          },
        },
        {
          ...pyranda,
          facing: looks ? "right" : pyranda.facing,
          act(s) {
            alive(s, t, 6, 0.8);
            bows(s, -4);
            // The click makes it jump.
            s.move(0, -3.5 * bump(t, HIP_AT + 0.08, HIP_AT + 0.32));
            s.shut(blinks(t, [HIP_AT + 0.06]));
          },
        },
      ],
    };
  },
};

export const UP_THE_STAIRS: readonly Clip[] = [
  BURSTS_OUT,
  CRAWLS_OUT,
  NEVER_LOOKS_ROUND,
  HIP_SHUTS_IT,
];
