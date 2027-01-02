/** Shot 4: Pyranda lies across the sill, and comes out on mitts and knees: two
 *  pulls, a third that slips, and it lies down for good; the bag comes last.
 *  Voltkit makes room, and waits. */
import { alive } from "../../../engine/acting";
import { both, SIDE, strides, turning } from "../../../engine/arm-poses";
import { gaitAt, stepsOver } from "../../../engine/gait";
import { RIG_TALL } from "../../../engine/studio";
import type { TailPose } from "../../../engine/tail-chain";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix } from "../../../engine/time";
import { bows } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { cord } from "../props/cord";
import { FORTY_FLOORS } from "../shots/forty-floors";
import { BAG_COMES } from "../plan/moments";
import { shotOf, type Clip } from "./clip";
import { lineIn, saying } from "./lines";
import { onTheSill } from "./over-the-sill";

const LINE = lineIn(4, "ep3-02-pyranda-floors");
/** Its strap: from the bag's neck, from the middle of its foot, to the coat's
 *  back, from where its owner is; in heights. It is taut all the way. */
const STRAP = {
  bag: { x: 0.06, up: 0.19 },
  coat: { x: -0.2, up: 0.24 },
  taut: 1.01,
} as const;
/** The bag hangs on it behind the sill. As its owner drops, it is pulled up over
 *  the edge, tips after the strap, and stays behind the tail's root. */
const OVER_THE_EDGE = { up: 0.03, tips: 30, long: 0.2 } as const,
  ON_THE_SILL = { x: -5.34, y: -2.27 } as const,
  LIES = { x: -5.31, y: -2.16 } as const;
function bagAt(t: number) {
  const { tips, plops } = BAG_COMES,
    falls = ease(t, tips, plops);
  return {
    at: {
      x: mix(ON_THE_SILL.x, LIES.x, falls),
      y: mix(ON_THE_SILL.y, LIES.y, falls),
      up: 0,
    },
    lifted: OVER_THE_EDGE.up * bump(t, tips - 0.06, plops),
    turn:
      OVER_THE_EDGE.tips * bump(t, tips - 0.08, plops) -
      5 * bump(t, plops, plops + 0.24),
    shows: ease(t, tips - OVER_THE_EDGE.long, tips),
  };
}

/** From where shot 3 left it, still looking at the door: it sees Pyranda, backs
 *  two steps out of its way, waits, and taps a foot. */
const STEPS = { from: { x: -4.12, y: -1.5 }, until: 0.7 } as const,
  SEES_AT = 0,
  TAPS = { from: 0.9, a: 2.1 } as const,
  /** At "floors" it smiles less. */
  SORRY_AT = LINE.at + 1.16;
/** Its tail's tip taps along, twice as fast, and hangs once it is sorry. */
function tapping(t: number, taps: number): TailPose {
  const { bends } = swaying(TAILS.pleased, t, 5),
    sorry = ease(t, SORRY_AT, SORRY_AT + 0.5),
    tip = 16 * taps * Math.sin(t * Math.PI * 2 * TAPS.a) ** 2;
  return {
    bends: bends.map(
      (it, i) =>
        mix(it, TAILS.low.bends[i], 0.6 * sorry) - (i > 2 ? tip * (i - 2) : 0),
    ),
  };
}
function waiting(voltkit: Actor, t: number): Actor {
  const size = 1 / RIG_TALL,
    sees = t >= SEES_AT,
    sorry = t >= SORRY_AT,
    k = clamp(t / STEPS.until),
    x = mix(STEPS.from.x, voltkit.at.x, k),
    y = mix(STEPS.from.y, voltkit.at.y, k),
    walks = k < 1,
    // (Its arms come to rest as its last step does.)
    rests = ease(t, STEPS.until - 0.15, STEPS.until + 0.3),
    way = stepsOver({ from: STEPS.from.x, to: voltkit.at.x, size }),
    gait = gaitAt(way, { x, y: 0, size }, "left"),
    taps =
      t > TAPS.from && !sorry
        ? bump(((t - TAPS.from) * TAPS.a) % 1, 0, 0.6)
        : 0;
  return {
    ...{ ...voltkit, facing: "left" },
    at: { x, y, up: 0 },
    tail: tapping(t, taps),
    plain: sorry,
    mood: sorry ? "worried" : sees ? "happy" : "normal",
    mouth: sorry ? "small" : "open",
    legs: walks ? gait.legs : undefined,
    arms: turning(
      strides("voltkit", gait.swing),
      both(SIDE.farHangs, SIDE.hangs),
      rests,
    ),
    act(s) {
      alive(s, t, 3.4, 0.8);
      if (walks) s.move(0, -gait.rise);
      bows(s, 8 * rests + 3 * ease(t, SORRY_AT, SORRY_AT + 0.3));
      s.p.legR.rotation -= 0.16 * taps * s.side;
    },
  };
}

export const CRAWLS_OUT: Clip = {
  shot: shotOf(FORTY_FLOORS, 4),
  seconds: 3.1,
  faces: {
    voltkit: [
      { from: SEES_AT, mood: "happy" },
      { from: SORRY_AT, mood: "worried", plain: true, dims: 0.2 },
    ],
  },
  moves: (t, { who: [pyranda, voltkit] }, { bagOnFloor }) => {
    const { at, lifted, turn, shows } = bagAt(t),
      its = onTheSill(pyranda, t);
    return {
      things: [
        cord(
          { ...at, x: at.x + STRAP.bag.x, up: STRAP.bag.up * shows },
          { x: its.at.x + STRAP.coat.x, y: at.y, up: STRAP.coat.up },
          { taut: STRAP.taut },
        ),
        ...(shows > 0 ? [bagOnFloor(at, turn, { lifted, shows })] : []),
      ],
      who: [
        { ...its, mouth: saying(LINE, t, "small" as const, "hurt") },
        waiting(voltkit, t),
      ],
    };
  },
};
