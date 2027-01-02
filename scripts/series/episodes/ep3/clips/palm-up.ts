/** Shot 58: a pink eye opens under the tank, one long arm slides out to us,
 *  turns its palm up, and waits. */
import { alive, blinks } from "../../../engine/acting";
import { bump, clamp, ease } from "../../../engine/time";
import { leansBack } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { underTheTank } from "../props/under-the-tank";
import { SECOND_VISITOR } from "../shots/second-visitor";
import { shotOf, type Clip } from "./clip";

/** The line (ep3-25-shadopus) is said over the open palm: "That's mine." as it
 *  opens, "And so is the box." with one more please; then it waits. */
const EYE = [0.05, 0.6] as const,
  /** It comes out, stops to feel the floor, and comes on. */
  SLIDES = [
    { from: 0.6, until: 1.3, to: 0.6 },
    { from: 1.55, until: 2.1, to: 1 },
  ] as const,
  FEELS = { from: 1.3, until: 1.55, by: 0.018 } as const,
  TURNS = [2.1, 2.8] as const,
  /** The palm closes so much, and opens again. */
  PLEASE = { from: 4.1, until: 4.9, shuts: 0.4 } as const,
  /** The keys come free as the arm leaves, and swing out. */
  KEYS = { from: 0.9, swings: 26, fast: 9, dies: 1.1 } as const;
const WIDE = 0.85,
  TURNS_TO_IT = 0.7;

export const PALM_UP: Clip = {
  shot: shotOf(SECOND_VISITOR, 58),
  seconds: 5.67,
  moves(t, { who }, { staff }) {
    // (It breathes: the pad is never quite still.)
    const breath = 0.02 * Math.sin(t * 2.4),
      slid = SLIDES.reduce(
        (at, { from, until, to }) => at + (to - at) * ease(t, from, until),
        0,
      ),
      feels = FEELS.by * bump(t, FEELS.from, FEELS.until),
      out = slid - feels,
      please = PLEASE.shuts * bump(t, PLEASE.from, PLEASE.until),
      turned = clamp(ease(t, ...TURNS) * (0.98 + breath) * (1 - please), 0, 1),
      shut = blinks(t, [3.3, 5.45], 0.3),
      startled = bump(t, SLIDES[0].from, SLIDES[0].from + 0.5),
      free = Math.max(0, t - KEYS.from);
    return {
      before: underTheTank({
        open: WIDE * ease(t, ...EYE) * (1 - shut),
        palm: { out: out * (0.995 + breath * 0.25), turned },
        keys: {
          art: staff.keys,
          out: ease(t, KEYS.from - 0.25, KEYS.from),
          swings:
            KEYS.swings *
            Math.exp(-free / KEYS.dies) *
            Math.cos(free * KEYS.fast),
        },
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
