/** Shot 1, the cold open: the tail spins, the wire winds in, and Voltkit sticks
 *  to it by its back. "You're back!", at once. It pushes off, and is back. (The council's
 *  second sheet, "1 · Stuck".) */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, turning } from "../../../engine/arm-poses";
import { bump, clamp, ease, swings } from "../../../engine/time";
import { bows, earsBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import type { HeldBox } from "../cast/the-box";
import { POST, tailHolding } from "../props/coil-tail";
import { heldOn } from "../props/pulling-tail";
import { liveWire, wireLight } from "../props/live-wire";
import { spinning } from "../props/tail-spin";
import { STUCK } from "../plan/moments";
import {
  COILEMUR,
  FLIES_BACKWARD,
  lensAt,
  tipOf,
} from "../shots/flies-backward";
import type { Clip } from "./clip";
import { onThePost } from "./hangs-by-the-coat";
import { lineIn, saying } from "./lines";
import { backOf, flownAt, gives, jolted, trailingLegs } from "./pulled-home";
import { GETS, pushesOff } from "./pushes-off";
import { comesUp, swungTail, together, weighs, type Swing } from "./swinging";

const YOU_ARE_BACK = lineIn(1, "ep3-01-coilemur");
/** When its back hits the tail; when its goggles click on it; from when to when
 *  it pushes off; and when it is back on it. */
const { thunk: THUNK, back: BACK } = STUCK,
  CLICK = [0.52, STUCK.clicks] as const,
  PUSHES = [1.68, 2.4] as const;
/** Glad the moment it is there, Coilemur comes up to it by so much, on one
 *  hop, its words already on the way. */
const COMES_UP = { from: THUNK + 0.03, to: 0.8, far: 0.34, high: 0.1 } as const;
/** Both bounce with the words, each time a little less. */
const BOUNCES = [0.82, 1.16, 1.5] as const,
  BOUNCE = { lasts: 0.3, high: 0.075, late: 0.07 } as const;
const SPINS_A_SECOND = 3.4;

const bounceAt = (t: number) =>
  BOUNCES.reduce(
    (sum, at, i) => sum + bump(t, at, at + BOUNCE.lasts) * (1 - 0.25 * i),
    0,
  );
const {
  offAt,
  pushing,
  runs: runsAt,
} = pushesOff({
  ...{ from: PUSHES[0], until: PUSHES[1], back: BACK },
});
/** How the tail gives under it. */
function tailAt(t: number): Swing {
  const again = swings(t, BACK, 14, 5),
    bounce = bounceAt(t - BOUNCE.late);
  return together(
    gives(t, THUNK),
    { right: 0.07 * again, up: -0.02 * again, turn: 5 * again },
    {
      right: -GETS.bends * offAt(t),
      up: 0.05 * bounce,
      turn: -6 * offAt(t) - 2 * bounce,
    },
  );
}
const voltkitAt = (t: number) => (t < THUNK ? flownAt(t, THUNK) : tailAt(t));
/** Its feet run on the air; before that they come last, out ahead of it. */
const legsAt = (t: number) => runsAt(trailingLegs(voltkitAt, t, THUNK), t);
function boxAt(t: number): HeldBox {
  const box = jolted(t, THUNK),
    runs = pushing(t);
  return { ...box, up: box.up + 1.4 * runs, tip: (box.tip ?? 0) + 3 * runs };
}

function voltkit(t: number): Actor {
  const hit = bump(t, THUNK - 0.03, THUNK + 0.2),
    runs = pushing(t),
    swing = voltkitAt(t),
    flat = t > PUSHES[1] + 0.05;
  return {
    ...onThePost(COILEMUR, {
      ...{ swing, legs: legsAt(t), box: boxAt(t), off: GETS.off * offAt(t) },
      // (A little: further, the band's end would leave the back of its head.)
      goggles: 0.13 * ease(t, ...CLICK) + 0.03 * swings(t, CLICK[1], 22, 9),
    }),
    mood: runs > 0.5 ? "determined" : flat ? "normal" : "worried",
    mouth: t < CLICK[1] ? "agape" : runs > 0.5 ? "strained" : "flat",
    gaze: !flat ? undefined : t < 2.95 ? "right" : "down-left",
    act(s) {
      bows(s, 5 * runs - 7 * hit + 4);
      earsBack(s, -0.5 * hit);
      if (t >= THUNK) weighs(s, swing);
      s.squash(
        1 - 0.13 * hit - 0.04 * bump(t, BACK - 0.03, BACK + 0.2),
        1 + 0.08 * hit,
      );
      s.shut(
        Math.max(
          ease(t, THUNK - 0.03, THUNK + 0.02) * (1 - ease(t, 0.64, 0.76)),
          flat ? blinks(t, [2.52], 0.2) : 0,
        ),
      );
    },
  };
}

export const COLD_OPEN: Clip = {
  shot: FLIES_BACKWARD,
  seconds: 3.4,
  faces: {
    coilemur: [
      { from: 0, mood: "happy", gaze: "left" },
      { from: 0, mood: "normal", gaze: "left" },
    ],
    voltkit: [
      { from: 0, mood: "normal", gaze: "right" },
      { from: 0, mood: "normal", gaze: "down-left" },
      { from: 0, mood: "determined" },
    ],
  },
  moves(t, { who: [, coilemur] }, { metal }) {
    const comes = ease(t, COMES_UP.from, COMES_UP.to) * COMES_UP.far,
      hops = COMES_UP.high * bump(t, COMES_UP.from, COMES_UP.to),
      bounce = bounceAt(t),
      // (It spins down when it has what it wants.)
      slows = ease(t, THUNK + 0.03, 0.85),
      turns = SPINS_A_SECOND * (t - 0.55 * clamp(t - THUNK, 0, 0.4)),
      tail = spinning(
        swungTail(comesUp(POST, comes), tailAt(t)),
        Math.min(turns, SPINS_A_SECOND * 0.67),
        1 - slows,
      ),
      it = voltkit(t),
      wire = [tipOf(tail), backOf(it)] as const,
      pulls = t < THUNK;
    return {
      lens: lensAt(ease(t, 0.75, 1.7)),
      things: pulls ? [liveWire(...wire, 1, t)] : [],
      lights: pulls ? [wireLight(...wire)] : [],
      who: [
        it,
        {
          ...{ ...coilemur, says: undefined },
          at: {
            ...COILEMUR,
            x: COILEMUR.x - comes,
            up: hops + BOUNCE.high * bounce,
          },
          behind: tailHolding(tail, heldOn(metal)),
          mouth: saying(YOU_ARE_BACK, t, "open" as const, "happy"),
          mood: t < COMES_UP.from ? "normal" : "happy",
          arms: turning(
            both(FRONT.shows),
            both(FRONT.up),
            ease(t, THUNK, THUNK + 0.25) * (1 - 0.3 * ease(t, 2.5, 2.9)),
          ),
          act(s) {
            alive(s, t, 2.4, 0.8);
            tilts(s, -7 * ease(t, COMES_UP.from, COMES_UP.to));
            const lands = bump(t, COMES_UP.to - 0.02, COMES_UP.to + 0.14);
            s.squash(1 + 0.05 * lands, 1 - 0.07 * lands);
            s.shut(blinks(t, [2.9]));
          },
        },
      ],
    };
  },
};
