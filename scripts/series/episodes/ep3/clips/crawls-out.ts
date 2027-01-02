/** Shot 4: Pyranda comes out of the stairs on mitts and knees: three pulls, a
 *  fourth that slips, and it lies down for good. Voltkit makes room, and waits. */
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
import { BAG, FORTY_FLOORS } from "../shots/forty-floors";
import { BAG_LATE, PULLS } from "../plan/moments";
import { shotOf, type Clip } from "./clip";
import { comeBy, crawling } from "./crawl";
import { lineIn, saying } from "./lines";

const LINE = lineIn(4, "ep3-02-pyranda");
const COMES = PULLS.reduce((all, { brings }) => all + brings, 0);
/** Its arms give way, and it lies there. */
const GIVES_WAY = [3.75, 4.3] as const;
/** Dragged along on our side of its tail, its nuts in sight, it follows a pull a
 *  moment later. */
const BAG_NEARER = 0.3;
/** Its cord: from the bag's neck, from the middle of its foot, to the coat's
 *  back, from where its owner is; in heights. */
const CORD = {
  bag: { x: 0.06, up: 0.19 },
  coat: { x: -0.3, up: 0.2 },
} as const;
/** It is flung out of the doorway after its owner: from so far to the
 *  right, there by then. */
const BAG_FLUNG = { x: 0.34, until: 0.3 } as const;
/** The first pull brings it out of the dark. */
const IN_THE_DARK = { back: -2.1 } as const;
/** Out of shot 3b it still falls: so high, so steep, and flat at once. */
const FALLS = { until: 0.15, up: 0.2, steep: 42 } as const;

const outOfTheDark = (y: number, t: number) =>
  mix(IN_THE_DARK.back, y, ease(t, PULLS[0].at, PULLS[0].at + PULLS[0].long));

/** Its tail drags behind it, and sinks last. (Its headings turn with a body
 *  laid over: less than 0 is down to the floor.) */
const SINKS = [4.3, 4.9] as const;
export const DRAGS = [-104, -104, -84, -64, -40],
  SUNK = [-92, -88, -84, -78, -62];
/** How high its flame burns, against the game's own. */
const TIRED_FIRE = { works: 0.8, lies: 0.42 } as const;
const dragging = (t: number): TailPose => {
  const sunk = ease(t, ...SINKS),
    // (It streams behind a body that falls: no sharp bend at its root.)
    falls = 1 - ease(t, 0, FALLS.until);
  return {
    bends: DRAGS.map((it, i) => mix(it, SUNK[i], sunk) + FALLS.steep * falls),
    fire: mix(TIRED_FIRE.works, TIRED_FIRE.lies, ease(t, ...GIVES_WAY)),
  };
};

function crawler(pyranda: Actor, t: number): Actor {
  const lies = ease(t, ...GIVES_WAY),
    { up, ...crawls } = crawling(t, PULLS, lies),
    falls = 1 - ease(t, 0, FALLS.until),
    thuds = bump(t, FALLS.until - 0.03, FALLS.until + 0.24),
    // Fast while it works, one long breath at the end.
    breath = mix(Math.sin(t * 8), Math.sin((t - GIVES_WAY[1]) * 3.4), lies);
  return {
    ...{ ...pyranda, says: undefined },
    at: {
      x: pyranda.at.x - COMES + comeBy(t, PULLS),
      y: outOfTheDark(pyranda.at.y, t),
      up: up + FALLS.up * falls,
    },
    mouth: saying(LINE, t, "small" as const, "hurt"),
    ...crawls,
    tilt: crawls.tilt - FALLS.steep * falls,
    tail: dragging(t),
    // Long along the floor, for a body so short.
    act: (s) =>
      s.squash(
        0.94 - 0.02 * breath - 0.09 * thuds,
        1.3 + 0.02 * breath + 0.06 * thuds,
      ),
  };
}

/** From where shot 3 left it, still looking at the door: it sees Pyranda, backs
 *  two steps out of its way, waits, and taps a foot. */
const STEPS = { from: { x: -4.12, y: -1.5 }, until: 0.7 } as const,
  SEES_AT = 0,
  TAPS = { from: 1.3, a: 2.1 } as const,
  /** At "floors" it smiles less. */
  SORRY_AT = LINE.at + 3.73;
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
  seconds: 5,
  faces: {
    voltkit: [
      { from: SEES_AT, mood: "happy" },
      { from: SORRY_AT, mood: "worried", plain: true, dims: 0.2 },
    ],
  },
  moves: (t, { who: [pyranda, voltkit] }, { bagOnFloor }) => {
    const late = t - BAG_LATE,
      flung = clamp(1 - t / BAG_FLUNG.until),
      bag = {
        x: BAG.x - COMES + comeBy(late, PULLS) + BAG_FLUNG.x * flung,
        y: outOfTheDark(BAG.y - BAG_NEARER, t) + BAG_NEARER,
        up: 0,
      },
      its = crawler(pyranda, t);
    return {
      things: [
        cord(
          { ...bag, x: bag.x + CORD.bag.x, up: CORD.bag.up },
          {
            // (To its back, that is over its feet as it falls.)
            x: its.at.x + CORD.coat.x + 1.3 * BAG_FLUNG.x * flung,
            ...{ y: bag.y, up: CORD.coat.up },
          },
          1,
        ),
        bagOnFloor(
          bag,
          // (It tips back at each pull, and comes down flat.)
          5 * bump(late, PULLS[0].at, PULLS[0].at + 0.6) +
            4 * bump(late, PULLS[1].at, PULLS[1].at + 0.6),
        ),
      ],
      who: [its, waiting(voltkit, t)],
    };
  },
};
