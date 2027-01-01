/**
 * How Cindrake stands and looks in each line it has (plan/shots.md), before
 * anything moves. `shot`: its number there.
 */
import { FRONT, SIDE, arm, both } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import type { Actor } from "./actors";
import type { LinePose } from "./line-pose";

const { hip, out, up, belly, hangs } = {
  ...FRONT,
  hangs: { upper: 50, fore: 3 },
};
/** The spoon up and out, clear of the horn on that side. It is always in the
 *  same paw, its own right one: the one away from the tail and its flame. */
const RAISED = { upper: 74, fore: 118 } as const;
/** Its paw has no strength left: the spoon hangs from it. */
export const SPOON_HANGS = {
  arms: both({ upper: 34, fore: 30 }, belly),
  spoon: { arm: "armL", turn: -158, cake: "dab" },
} satisfies Partial<Actor>;
/** What it has seen up there takes the wind out of its flame. */
export const SHRUNK = 0.67;

export const CINDRAKE_LINES: readonly LinePose[] = [
  {
    shot: 13,
    line: "(marches out from behind the cake)",
    pose: {
      // (Up behind its back, as proud as the rest of it: past the cake sooner.)
      tail: { bends: [-6, 4, 14, 46, 84] },
      ...{ facing: "right", mood: "determined", mouth: "flat" },
      arms: [arm("armL", SIDE.farBehind), arm("armR", SIDE.raps)],
      spoon: { arm: "armR", turn: 80 },
      act: (s) => s.spin(0.05),
    },
  },
  {
    shot: 14,
    line: "You're LATE! Is that my butter?",
    pose: {
      tail: TAILS.rests,
      ...{ facing: "down", mood: "determined", mouth: "agape" },
      whenQuiet: "flat",
      arms: both(RAISED, hip),
      spoon: { arm: "armL", turn: -34 },
      flame: 1.15,
    },
  },
  {
    shot: 16,
    line: "Last one on the left! Gimme!",
    pose: {
      tail: TAILS.rests,
      ...{ facing: "down", mood: "determined", gaze: "left", mouth: "open" },
      arms: both(out, hip),
      spoon: { arm: "armL", turn: -76 },
      act: (s) => s.spin(-0.06),
    },
  },
  {
    shot: 20,
    line: "It's called BAKING!",
    pose: {
      tail: TAILS.pleased,
      ...{ facing: "down", mood: "happy", mouth: "agape" },
      arms: both(RAISED, belly),
      spoon: { arm: "armL", turn: -40 },
      flame: 1.2,
    },
  },
  {
    shot: 27,
    line: "(ducks Spark Dart)",
    pose: {
      tail: TAILS.low,
      ...{ facing: "down", mood: "surprised", mouth: "eek" },
      arms: both(belly),
      flame: 0.55,
      act(s) {
        s.squash(1.12, 0.8);
        s.p.head.y += 5;
      },
    },
  },
  {
    shot: 29.5,
    line: "VERY...",
    pose: {
      ...{ facing: "down", mood: "surprised", gaze: "up-right" },
      ...{ mouth: "agape", arms: both(hangs, belly), stares: true },
      ...{ floured: 1, flame: 1, tail: TAILS.low },
    },
  },
  {
    shot: 29.5,
    line: "...angry butter!",
    pose: {
      ...{ facing: "down", mood: "determined", mouth: "open" },
      whenQuiet: "grim",
      ...{ gaze: "up-left", stares: true, floured: 1, flame: 1.3 },
      // (It has been in its left paw since the leap over the box.)
      arms: both(hip, RAISED),
      spoon: { arm: "armR", turn: 34 },
      tail: TAILS.stiff,
      act(s) {
        s.p.head.rotation -= 0.07;
      },
    },
  },
  {
    shot: 44,
    line: "My OVEN! You guys are SO...",
    pose: {
      tail: TAILS.stiff,
      ...{ facing: "down", mood: "determined", mouth: "agape" },
      arms: both(RAISED, hip),
      spoon: { arm: "armL", turn: -30 },
      flame: 2,
    },
  },
  {
    shot: 44,
    line: "...ooh.",
    pose: {
      tail: TAILS.rests,
      ...{ facing: "down", mood: "surprised", gaze: "up-right" },
      ...{ mouth: "small", arms: both(hangs, belly), flame: 0.8 },
      act(s) {
        s.p.head.rotation += 0.08;
      },
    },
  },
  {
    shot: 46,
    line: "THAT'S what the cake needed!",
    pose: {
      tail: TAILS.pleased,
      ...{ facing: "down", mood: "happy", mouth: "agape" },
      arms: both(up),
      flame: 1.15,
      act: (s) => s.squash(0.97, 1.05),
    },
  },
  {
    shot: 48,
    line: "I ordered butter. A MONTH ago!",
    pose: {
      tail: TAILS.rests,
      ...{ facing: "down", mood: "determined", mouth: "open" },
      arms: both(RAISED, hip),
      spoon: { arm: "armL", turn: -34 },
    },
  },
  {
    shot: 52,
    line: "Funny. Some shady guy was looking for a box, too.",
    pose: {
      tail: TAILS.low,
      ...{ facing: "down", mood: "gentle", gaze: "left", mouth: "small" },
      arms: both(FRONT.offers, belly),
      spoon: { arm: "armL", turn: -24, cake: "bitten" },
    },
  },
  {
    shot: 54,
    line: "Super polite. Way too many arms.",
    pose: {
      // (So near, its flame stays in the frame.)
      tail: TAILS.rests,
      ...{ facing: "down", mood: "gentle", gaze: "left", mouth: "forced" },
      arms: both(FRONT.offers, belly),
      spoon: { arm: "armL", turn: -24, cake: "bitten" },
    },
  },
  {
    shot: 55,
    line: "(stares up at the wall)",
    pose: {
      tail: TAILS.rests,
      ...{ facing: "down", mood: "surprised", gaze: "up-right" },
      ...{ mouth: "small", flame: SHRUNK, ...SPOON_HANGS },
    },
  },
  {
    shot: 62,
    line: "...I don't want the butter anymore.",
    pose: {
      tail: TAILS.low,
      ...{ facing: "down", mood: "worried", mouth: "small" },
      arms: both(belly),
      flame: 0.3,
      act: (s) => s.squash(1.04, 0.94),
    },
  },
];
