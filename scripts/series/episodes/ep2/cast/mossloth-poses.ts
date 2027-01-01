/**
 * How Mossloth stands and looks in each of its shots (plan/shots.md), before
 * anything moves. It is never in a hurry: heavy lids, arms that hang, and one
 * small thing at a time.
 */
import { arm, both, posesOf } from "../../../engine/arm-poses";
import { bows, leansBack, tilts } from "./leaning";
import type { LinePose } from "./line-pose";

const { front, side } = posesOf("mossloth");
/** Out before it, to who stands there. */
const PAW_IN_PAW = { upper: 72, fore: 80 } as const;

export const MOSSLOTH_LINES: readonly LinePose[] = [
  {
    shot: 12,
    line: "...Spoon.",
    pose: {
      // (Round to the wall and up, where the shadow is.)
      ...{ facing: "left", mood: "listening", mouth: "small" },
      // (Its far paw is still in Pyranda's.)
      arms: both(PAW_IN_PAW, side.hangs),
      act(s) {
        leansBack(s, 11);
        bows(s, -20);
      },
    },
  },
  {
    shot: 17,
    line: "(shuffles up, to the customer)",
    pose: {
      ...{ facing: "left", mood: "gentle", mouth: "shut" },
      arms: both(side.farAhead, side.behind),
      act: (s) => bows(s, 3),
    },
  },
  {
    shot: 18,
    line: "(the same, from behind)",
    pose: { facing: "up", mood: "gentle" },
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
      ...{ facing: "down", mood: "worried", gaze: "left", mouth: "small" },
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
    shot: 42.5,
    line: "(only now its arms are up: Sloth Time, as in episode 1)",
    pose: {
      ...{ facing: "right", mood: "gentle", mouth: "shut" },
      arms: both(side.farReaches, side.reaches),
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

/** The blast shook some of the flour off Mossloth, too: the rest stays. It is
 *  the last to hurry and pat it off. */
export const STILL_DUSTED = 0.55;
