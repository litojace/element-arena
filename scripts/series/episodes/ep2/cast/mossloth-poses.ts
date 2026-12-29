/**
 * How Mossloth stands and looks in each of its shots (plan/shots.md), before
 * anything moves. It is never in a hurry: heavy lids, arms that hang, and one
 * small thing at a time.
 */
import { arm, both, posesOf } from "../../../engine/arm-poses";
import { bows, leansBack, tilts } from "./leaning";
import type { LinePose } from "./line-pose";

const { front, side } = posesOf("mossloth");
/** As high as it goes: beside the cheek, out to the side, all three claws
 *  clear of the head (puppet/poses/ep2-6b-arm). */
const HIGHEST = { upper: 84, fore: 132 } as const;

export const MOSSLOTH_LINES: readonly LinePose[] = [
  {
    shot: 12,
    line: "...Spoon.",
    pose: {
      ...{ facing: "down", mood: "listening", gaze: "up-left" },
      mouth: "small",
      act: (s) => tilts(s, -9),
    },
  },
  {
    shot: 17,
    line: "(shuffles up, its back to the box)",
    pose: {
      ...{ facing: "right", mood: "gentle", mouth: "shut" },
      arms: both(side.farAhead, side.behind),
      act: (s) => bows(s, 3),
    },
  },
  {
    shot: 22,
    line: "(knock: it freezes)",
    pose: {
      ...{ facing: "right", mood: "surprised", mouth: "shut" },
      act(s) {
        leansBack(s, -3);
        s.squash(0.98, 1.03);
      },
    },
  },
  {
    shot: 32,
    line: "(looks left at the box)",
    pose: {
      ...{ facing: "left", mood: "gentle", mouth: "shut" },
      act: (s) => bows(s, 3),
    },
  },
  {
    shot: 32,
    line: "...Which one?",
    pose: {
      ...{ facing: "down", mood: "worried", gaze: "right", mouth: "small" },
      // (The box is on that side; it looks at the other one.)
      arms: both({ upper: 62, fore: 78 }, front.hangs),
      act: (s) => tilts(s, 5),
    },
  },
  {
    shot: 34,
    line: "(its arm starts up)",
    pose: {
      ...{ facing: "down", mood: "determined", gaze: "left", mouth: "shut" },
      arms: both({ upper: 52, fore: 44 }, front.hangs),
    },
  },
  {
    shot: 41,
    line: "...Still counts.",
    pose: {
      ...{ facing: "left", mood: "happy", mouth: "small" },
      arms: [arm("armL", side.farHangs), arm("armR", side.hangs)],
      act: (s) => bows(s, 10),
    },
  },
  {
    shot: 42,
    line: "(only now its arm is up)",
    pose: {
      ...{ facing: "down", mood: "normal", gaze: "up", mouth: "shut" },
      // (Not the one beside the leaves in its moss.)
      arms: both(front.hangs, HIGHEST),
    },
  },
  {
    shot: 56,
    line: "(turned to the wall)",
    pose: { facing: "up", mood: "normal" },
  },
  {
    shot: 58,
    line: "...Wasn't going to.",
    pose: {
      ...{ facing: "down", mood: "surprised", gaze: "left", mouth: "small" },
      act: (s) => s.squash(1.02, 0.97),
    },
  },
];
