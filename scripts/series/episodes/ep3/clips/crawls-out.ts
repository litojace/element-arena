/** Shot 4: Pyranda comes out of the stairs on its belly: two pulls, a third
 *  that slips, and it lies down for good. Voltkit makes room, and waits. */
import { alive } from "../../../engine/acting";
import { both, SIDE, strides } from "../../../engine/arm-poses";
import { gaitAt, stepsOver } from "../../../engine/gait";
import { RIG_TALL } from "../../../engine/studio";
import type { TailPose } from "../../../engine/tail-chain";
import { bump, clamp, ease, mix } from "../../../engine/time";
import { bows } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { cord } from "../props/cord";
import { nearArmOver } from "../props/near-arm-over";
import { raisedHead } from "../props/raised-head";
import { BAG, FORTY_FLOORS } from "../shots/forty-floors";
import { shotOf, type Clip } from "./clip";
import { crawling, type Pull } from "./crawl";
import { lineIn, saying } from "./lines";

const LINE = lineIn(4, "ep3-02-pyranda");
/** Each with how far it brings it, in heights. The third paw slips. */
const PULLS = [
  { at: 0.8, long: 0.75, reaches: 1, brings: 0.17 },
  { at: 2.1, long: 0.7, reaches: 0.85, brings: 0.11 },
  { at: 3.3, long: 0.25, reaches: 0.55, brings: 0.015 },
] as const satisfies readonly (Pull & { brings: number })[];
const COMES = PULLS.reduce((all, { brings }) => all + brings, 0);
/** Its arms give way, and it lies there. */
const GIVES_WAY = [3.6, 4.2] as const;
/** Dragged along on our side of its tail, its nuts in sight, it follows a pull a
 *  moment later. */
const BAG_AT = { x: BAG.x + 0.12, nearer: 0.3 } as const;
const BAG_LATE = 0.14;
/** Its cord: from the bag's neck, from the middle of its foot, to the coat's
 *  back, from where its owner is; in heights. */
const CORD = {
  bag: { x: 0.06, up: 0.19 },
  coat: { x: -0.3, up: 0.2 },
} as const;
/** Its weight, from its picture's middle: on its belly, not under its chin. */
const BELLY_AT = -0.24;
/** The first pull brings it out of the dark. */
const IN_THE_DARK = { back: -2.3 } as const;

/** How far it has come at `t`. */
const comeBy = (t: number) =>
  PULLS.reduce(
    (all, { at, long, brings }) => all + brings * ease(t, at, at + long),
    0,
  );
const outOfTheDark = (y: number, t: number) =>
  mix(IN_THE_DARK.back, y, ease(t, PULLS[0].at, PULLS[0].at + PULLS[0].long));

/** Its tail drags behind it, and sinks last. (Its headings turn with a body
 *  laid over: less than 0 is down to the floor.) */
const SINKS = [4.2, 4.9] as const;
export const DRAGS = [-46, -56, -54, -36, 0],
  SUNK = [-62, -82, -86, -76, -44];
const dragging = (t: number): TailPose => {
  const sunk = ease(t, ...SINKS);
  return { bends: DRAGS.map((it, i) => mix(it, SUNK[i], sunk)) };
};

function crawler(pyranda: Actor, t: number): Actor {
  const lies = ease(t, ...GIVES_WAY),
    reaches = PULLS.reduce(
      (all, { at, reaches }) => all + reaches * bump(t, at - 0.55, at + 0.3),
      0,
    ),
    // Fast while it works, one long breath at the end.
    breath = mix(Math.sin(t * 8), Math.sin((t - GIVES_WAY[1]) * 3.4), lies);
  return {
    ...{ ...pyranda, says: undefined },
    at: {
      x: pyranda.at.x - COMES + comeBy(t),
      y: outOfTheDark(pyranda.at.y, t),
      up: pyranda.at.up,
    },
    aside: BELLY_AT,
    mouth: saying(LINE, t, "small" as const, "hurt"),
    ...crawling(t, PULLS, lies),
    tail: dragging(t),
    before: [
      raisedHead(-84 + 12 * lies - 6 * reaches, -10 + 4 * lies, 17),
      nearArmOver,
    ],
    // Long along the floor, for a body so short.
    act: (s) => s.squash(0.94 - 0.02 * breath, 1.3 + 0.02 * breath),
  };
}

/** Two steps out of its way, from where shot 3 left it; it turns, waits, and
 *  taps a foot. */
const STEPS = { from: -4.05, until: 0.7 } as const,
  TURNS_AT = 0.8,
  TAPS = { from: 1.3, a: 2.1 } as const,
  /** At "floors" it smiles less. */
  SORRY_AT = LINE.at + 3.73;
function waiting(voltkit: Actor, t: number): Actor {
  const size = 1 / RIG_TALL,
    k = clamp(t / STEPS.until),
    x = mix(STEPS.from, voltkit.at.x, k),
    walks = k < 1,
    way = stepsOver({ from: STEPS.from, to: voltkit.at.x, size }),
    gait = gaitAt(way, { x, y: 0, size }, "right"),
    taps =
      t > TAPS.from && t < SORRY_AT
        ? bump(((t - TAPS.from) * TAPS.a) % 1, 0, 0.6)
        : 0;
  return {
    ...{ ...voltkit, facing: t < TURNS_AT ? "right" : "left" },
    at: { ...voltkit.at, x, up: 0 },
    mood: t < SORRY_AT ? "happy" : "worried",
    mouth: t < SORRY_AT ? "open" : "small",
    legs: walks ? gait.legs : undefined,
    arms: walks
      ? strides("voltkit", gait.swing)
      : both(SIDE.farHangs, SIDE.hangs),
    act(s) {
      alive(s, t, 3.4, 0.8);
      if (walks) s.move(0, -gait.rise);
      else bows(s, 8 + 3 * ease(t, SORRY_AT, SORRY_AT + 0.3));
      s.p.legR.rotation -= 0.16 * taps * s.side;
    },
  };
}

export const CRAWLS_OUT: Clip = {
  shot: shotOf(FORTY_FLOORS, 4),
  seconds: 5,
  faces: {
    voltkit: [{ from: SORRY_AT, mood: "worried" }],
  },
  moves: (t, { who: [pyranda, voltkit] }, { bagOnFloor }) => {
    const late = t - BAG_LATE,
      bag = {
        x: BAG_AT.x - COMES + comeBy(late),
        y: outOfTheDark(BAG.y, t) + BAG_AT.nearer,
        up: 0,
      },
      its = crawler(pyranda, t);
    return {
      things: [
        cord(
          { ...bag, x: bag.x + CORD.bag.x, up: CORD.bag.up },
          { x: its.at.x + CORD.coat.x, y: bag.y, up: CORD.coat.up },
          1,
        ),
        bagOnFloor(
          bag,
          -12 +
            5 * bump(late, PULLS[0].at, PULLS[0].at + 0.6) +
            4 * bump(late, PULLS[1].at, PULLS[1].at + 0.6),
        ),
      ],
      who: [its, waiting(voltkit, t)],
    };
  },
};
