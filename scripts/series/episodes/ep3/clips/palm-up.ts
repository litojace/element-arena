/** Shot 58: a pink eye opens under the tank, one long arm slides out to us,
 *  turns its palm up, and waits. */
import { alive, blinks } from "../../../engine/acting";
import { bump, clamp, ease } from "../../../engine/time";
import { leansBack } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { underTheTank } from "../props/under-the-tank";
import { SECOND_VISITOR } from "../shots/second-visitor";
import { shotOf, type Clip } from "./clip";

/** The line (ep3-25-shadopus) is said over the open palm; from its last word
 *  the palm waits, longer than a second. */
const EYE = [0.2, 0.62] as const,
  SLIDES = [0.65, 1.4] as const,
  TURNS = [1.3, 1.75] as const;
const WIDE = 0.85,
  TURNS_TO_IT = 0.7;

export const PALM_UP: Clip = {
  shot: shotOf(SECOND_VISITOR, 58),
  seconds: 5.4,
  moves(t, { who }) {
    // (It breathes: the pad is never quite still.)
    const breath = 0.02 * Math.sin(t * 2.4),
      out = ease(t, ...SLIDES),
      turned = clamp(ease(t, ...TURNS) * (0.98 + breath), 0, 1),
      shut = blinks(t, [3.05], 0.24),
      startled = bump(t, SLIDES[0], SLIDES[0] + 0.5);
    return {
      before: underTheTank({
        open: WIDE * ease(t, ...EYE) * (1 - shut),
        palm: { out: out * (0.995 + breath * 0.25), turned },
      }),
      who: who.map((it): Actor => ({
        ...it,
        // As shot 57 leaves it, until the arm comes.
        facing: t < TURNS_TO_IT ? "left" : it.facing,
        act(s) {
          alive(s, t, 3, 0.8);
          leansBack(s, t < TURNS_TO_IT ? 4 : 4 * out);
          s.move(0, -3 * startled);
        },
      })),
    };
  },
};
