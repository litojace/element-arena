/** Shot 58: a pink eye opens under the tank, one long arm slides out to us,
 *  turns its palm up, and waits. */
import { alive, blinks } from "../../../engine/acting";
import { faceAt, type FaceMark } from "../../../engine/faces";
import { bump, clamp, ease } from "../../../engine/time";
import { leansBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { underTheTank } from "../props/under-the-tank";
import { SECOND_VISITOR } from "../shots/second-visitor";
import { shotOf, type Clip } from "./clip";
import { turnsRound } from "./turns-round";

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
  KEYS = { from: 0.95, comes: 0.35, swings: 26, fast: 9, dies: 1.1 } as const;
/** Its eyes go with the arm as that comes; at "That's mine." to the badge on its
 *  own tail; at "And so is the box." over to the elevator, where that is; and
 *  back to the palm. */
const LOOKS: readonly FaceMark[] = [
  { from: 0, mood: "surprised" },
  { from: 0.95, mood: "surprised", gaze: "down-left" },
  { from: 2.3, mood: "surprised", gaze: "down-right" },
  { from: 3.35, mood: "surprised", gaze: "left" },
  { from: 4.25, mood: "surprised", gaze: "down" },
];
/** Its head goes a little with them, by so many degrees: over to the badge, and
 *  to the elevator; and sinks toward the palm. */
const HEAD_TURNS = [
    { out: [2.25, 2.55], back: [3.2, 3.45], tilts: 6 },
    { out: [3.3, 3.55], back: [4.2, 4.5], tilts: -8 },
  ] as const,
  TO_PALM = { from: 4.2, until: 4.6, sinks: 2.4 } as const;
const WIDE = 0.85,
  TURNS_TO_IT = 0.7;

export const PALM_UP: Clip = {
  shot: shotOf(SECOND_VISITOR, 58),
  seconds: 5.67,
  faces: { coilemur: LOOKS },
  moves(t, { who }, { staff }) {
    // (It breathes: the pad is never quite still.)
    const breath = 0.02 * Math.sin(t * 2.4),
      { face, shut: blink } = faceAt(t, LOOKS),
      slid = SLIDES.reduce(
        (at, { from, until, to }) => at + (to - at) * ease(t, from, until),
        0,
      ),
      feels = FEELS.by * bump(t, FEELS.from, FEELS.until),
      out = slid - feels,
      please = PLEASE.shuts * bump(t, PLEASE.from, PLEASE.until),
      turned = clamp(ease(t, ...TURNS) * (0.98 + breath) * (1 - please), 0, 1),
      shut = blinks(t, [3.3, 5.45], 0.3),
      turnsHead = HEAD_TURNS.reduce(
        (by, { out, back, tilts }) =>
          by + tilts * (ease(t, out[0], out[1]) - ease(t, back[0], back[1])),
        0,
      ),
      toPalm = ease(t, TO_PALM.from, TO_PALM.until),
      startled = bump(t, SLIDES[0].from, SLIDES[0].from + 0.5),
      free = Math.max(0, t - KEYS.from),
      turn = turnsRound(t, TURNS_TO_IT, 1);
    return {
      before: underTheTank({
        open: WIDE * ease(t, ...EYE) * (1 - shut),
        palm: { out: out * (0.995 + breath * 0.25), turned },
        keys: {
          art: staff.keys,
          out: ease(t, KEYS.from - KEYS.comes, KEYS.from),
          swings:
            KEYS.swings *
            Math.exp(-free / KEYS.dies) *
            Math.cos(free * KEYS.fast),
        },
      }),
      who: who.map((it): Actor => ({
        ...it,
        // As shot 57 leaves it, until the arm comes.
        facing: turn.turned ? it.facing : "left",
        before: [...(it.before ?? []), ...turn.before],
        ...{ mood: face.mood, gaze: face.gaze },
        act(s) {
          alive(s, t, 3, 0.8);
          leansBack(s, turn.turned ? 4 * out : 4);
          s.move(0, -3 * startled);
          tilts(s, turnsHead);
          s.p.head.y += TO_PALM.sinks * toPalm;
          s.shut(blink);
          turn.act(s);
        },
      })),
    };
  },
};
