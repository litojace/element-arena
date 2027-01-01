/**
 * How Voltkit stands and looks in each of its shots (plan/shots.md), before
 * anything moves. Who holds paws with whom is on the row's own sheet.
 */
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { seated } from "../../../engine/acting";
import { sittingLegsToUs, type LegPose } from "../../../engine/legs";
import { TAILS, tailOf } from "../../../engine/tail-poses";
import { BENCH } from "../kitchen-map";
import { balancing, balancingToUs } from "../../ep1/balancing";
import { bows, leansBack, tilts } from "./leaning";
import type { LinePose } from "./line-pose";
import { LUNGING, PLANTED } from "./strides";

/** Nine, on its crown, until the bench takes it: it rocks one way as the head
 *  gives the other. */
const rocking = (tip: number) => ({ onHead: true, tip }) as const;
const AT_EASE = tailOf("voltkit", "rests");
/** White all over, until it pats it off: what stays then (hard-to-pat.ts) is
 *  the same to the end. */
export const WHITE = 1,
  PATTED = 0.12;
/** On the bench, behind the box: where the floor's flour is plowed. */
const ON_BENCH = { x: 1.6, y: 1, up: BENCH.tall } as const;
/** Heels dug in ahead of a body that leans back 25 degrees, toes up
 *  (puppet/poses/ep2-1-slide). */
const PLOWING: readonly LegPose[] = [
  {
    ...{ leg: "legL", hip: { x: -5.4, y: -8 }, foot: { x: -7.5, y: -2.6 } },
    ...{ toes: -1, sole: 0.42 },
  },
  {
    ...{ leg: "legR", hip: { x: -0.6, y: -8 }, foot: { x: -1.5, y: -2.6 } },
    ...{ toes: -1, sole: 0.42, near: true },
  },
];
/** All of the far arm's reach: the near one's is half under its scarf. */
const STRAIGHT_OUT = { upper: 90, fore: 94 } as const;
/** The far paw up to a box that slips, beside its cheek. */
const FAR_UP = { upper: 68, fore: 128 } as const;
const HELD_ON = [
  arm("armL", { upper: 74, fore: 92 }),
  arm("armR", { upper: 44, fore: 98 }),
];
/** Dragged along by the box, both mitts on it. */
const DRAGGED: LinePose["pose"] = {
  tail: TAILS.streams,
  ...{ facing: "left", mood: "surprised", mouth: "agape", whenQuiet: "eek" },
  ...{ arms: HELD_ON, legs: PLOWING, floured: WHITE },
  box: { x: -43, up: 0 },
  act(s) {
    leansBack(s, 25);
    bows(s, -10);
  },
};

export const VOLTKIT_LINES: readonly LinePose[] = [
  {
    shot: 5,
    line: "Find a building. Count the doors.",
    pose: {
      tail: TAILS.pleased,
      ...{ facing: "down", mood: "happy", mouth: "agape", box: rocking(5) },
      arms: both(FRONT.hip, FRONT.up),
      act: (s) => tilts(s, -4),
    },
  },
  {
    shot: 8,
    line: "We'll be done by eight.",
    pose: {
      tail: AT_EASE,
      ...{ facing: "left", mood: "normal", mouth: "open", box: rocking(-6) },
      arms: [arm("armL", FAR_UP), balancing(0)[1]],
      act: (s) => bows(s, -5),
    },
  },
  {
    shot: 9,
    line: "...Yes.",
    pose: {
      tail: TAILS.stiff,
      ...{ facing: "down", mood: "surprised", gaze: "left" },
      ...{ mouth: "strained", box: rocking(-3), arms: balancingToUs() },
      act: (s) => s.squash(0.97, 1.04),
    },
  },
  {
    shot: 15,
    line: "Delivery! Where's the last door?",
    pose: {
      tail: TAILS.pleased,
      ...{ facing: "down", mood: "normal", mouth: "agape", box: rocking(-5) },
      arms: both(FRONT.up, FRONT.hip),
      act(s) {
        s.squash(1.03, 1.05);
        tilts(s, 4);
      },
    },
  },
  {
    shot: 25,
    line: "That's NOT butter!",
    pose: {
      tail: TAILS.streams,
      ...{
        facing: "left",
        mood: "surprised",
        mouth: "agape",
        whenQuiet: "eek",
      },
      ...{ arms: both(SIDE.farReaches, SIDE.reaches), legs: LUNGING },
      act(s) {
        leansBack(s, -20);
        bows(s, -14);
        s.move(0, -4);
      },
    },
  },
  {
    shot: 27,
    line: "(Spark Dart)",
    pose: {
      tail: TAILS.counters,
      ...{ facing: "left", mood: "determined", mouth: "open" },
      arms: both(STRAIGHT_OUT, SIDE.behind),
      legs: PLANTED,
      act: (s) => leansBack(s, -13),
    },
  },
  {
    shot: 29,
    line: "(white all over, blinks)",
    pose: {
      tail: TAILS.low,
      ...{ facing: "down", mood: "surprised", mouth: "shut" },
      ...{ arms: both(FRONT.hangs), floured: WHITE },
    },
  },
  {
    shot: 29,
    line: "Ah... ah... CHOO!",
    pose: {
      tail: TAILS.stiff,
      ...{ facing: "down", mood: "normal", mouth: "agape" },
      ...{ arms: both(FRONT.belly), floured: WHITE },
      act(s) {
        s.shut(1);
        s.squash(1.08, 0.9);
        s.p.head.y += 3;
      },
    },
  },
  {
    shot: 31,
    line: "Mossloth! Stop the box!",
    at: ON_BENCH,
    pose: DRAGGED,
  },
  {
    shot: 33,
    line: "THERE'S ONLY ONE!",
    at: ON_BENCH,
    // (The fire lights its face.)
    pose: {
      ...DRAGGED,
      rim: { from: 180, wide: 60, color: "#ff8a4a", power: 0.8 },
    },
  },
  {
    shot: 39,
    line: "(lands in a flour drift)",
    pose: {
      tail: TAILS.low,
      ...{ facing: "down", mood: "surprised", mouth: "small" },
      ...{
        arms: both(FRONT.lap),
        legs: sittingLegsToUs(),
        sits: 1,
        floured: WHITE,
      },
      act: (s) => seated(s, "voltkit"),
    },
  },
  {
    shot: 47,
    line: "So... you didn't order a box?",
    pose: {
      tail: AT_EASE,
      ...{ facing: "down", mood: "gentle", gaze: "right", mouth: "small" },
      ...{ arms: both(FRONT.belly, FRONT.out), floured: PATTED },
    },
  },
  {
    shot: 49,
    line: "Pyranda? Did YOU eat the butter?",
    pose: {
      tail: AT_EASE,
      ...{ facing: "left", mood: "listening", mouth: "flat" },
      ...{ arms: both(SIDE.farHangs, SIDE.hangs), floured: PATTED },
      act(s) {
        s.shut(0.42);
        bows(s, 3);
      },
    },
  },
  {
    shot: 56,
    line: "(turned to the wall)",
    pose: {
      tail: TAILS.low,
      ...{ facing: "up", mood: "normal" },
      floured: PATTED,
    },
  },
];
