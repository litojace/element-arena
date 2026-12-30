/**
 * How Pyranda stands and looks in each of its shots (plan/shots.md), before
 * anything moves. It is afraid all the way and does it anyway: ears down, small
 * in its shoulders, its tail low; only for the throw and the catch is it big.
 */
import type { MoveStage } from "../../../../../apps/client/src/animation/champion-moves";
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { TAILS, tailOf } from "../../../engine/tail-poses";
import { bows, leansBack, tilts, earsBack } from "./leaning";
import type { LinePose } from "./line-pose";
import { PLANTED } from "./strides";

const AT_EASE = tailOf("pyranda", "rests");
/** From the front: both ears pressed out and down, a little or flat. */
const EARS_LOW = { ears: 0.35 } as const,
  EARS_FLAT = { ears: 0.75 } as const;
/** Small: its head in its shoulders. */
const small = (s: MoveStage) => {
  s.squash(1.04, 0.94);
  s.p.head.y += 2;
};
/** One from the bag, in a closed paw. */
export const ONE_NUT = { big: 1, sunk: 0.42 } as const;
/** From the side, both paws on what it holds to its chest. */
const TO_ITS_CHEST = {
  far: { upper: 34, fore: 104 },
  near: { upper: 18, fore: 112 },
} as const;
/** Under the box's near end, from below (puppet/poses/ep2-5-catch). */
const UNDER_THE_END = [
  arm("armL", { upper: 66, fore: 90 }),
  // (The near one is seen: it takes the raised corner from below.)
  { ...arm("armR", { upper: 68, fore: 76 }), layer: "over" as const },
];
/** It has landed: its far edge is on the floor, the near one on both paws. */
/** (Its right side shows a little: it is a box, not a picture of one.) */
export const IN_ITS_ARMS = {
  x: -37,
  up: 0,
  tip: -24,
  on: "far",
  turned: 18,
} as const;

/** One paw on Voltkit's tail, the other round the bag: shots 7 and 8. */
export const HAS_THE_TAIL = {
  arms: both({ upper: 74, fore: 84 }, { upper: 40, fore: 80 }),
  // (Its paw is past the bag, not behind it.)
  ...{ bagCloser: 6.5, bagLower: 4 },
} as const;

export const PYRANDA_LINES: readonly LinePose[] = [
  {
    shot: 6,
    line: "(looks back at the dark lamp)",
    pose: {
      tail: TAILS.low,
      ...{ facing: "right", mood: "worried", mouth: "small" },
      arms: both(SIDE.farHangs, SIDE.hangs),
      act(s) {
        leansBack(s, 4);
        bows(s, -6);
        earsBack(s, 0.3);
      },
    },
  },
  {
    shot: 7,
    line: "What happens when it gets to zero?",
    pose: {
      tail: TAILS.low,
      ...{ facing: "left", mood: "worried", mouth: "open" },
      ...HAS_THE_TAIL,
      act(s) {
        bows(s, -7);
        earsBack(s, 0.2);
      },
    },
  },
  {
    shot: 8,
    line: "Eight o'clock... or number eight?",
    pose: {
      tail: AT_EASE,
      ...{ facing: "down", mood: "worried", gaze: "left", mouth: "small" },
      // (Both paws on its bag: it holds on to that.)
      ...{ arms: both(FRONT.belly), turned: EARS_LOW },
      act: (s) => tilts(s, 5),
    },
  },
  {
    shot: 11,
    line: "That's an axe.",
    pose: {
      tail: TAILS.stiff,
      ...{ facing: "down", mood: "surprised", gaze: "up-left" },
      // (Its own closed mouth smiles: under an axe it doesn't.)
      ...{ mouth: "small", whenQuiet: "small" },
      ...{ arms: both(FRONT.belly), turned: EARS_FLAT },
      act: small,
    },
  },
  {
    shot: 18,
    line: "(counts the doors)",
    pose: {
      tail: AT_EASE,
      ...{ facing: "up", mood: "normal" },
      arms: both(FRONT.hangs, { upper: 70, fore: 108 }),
      act: (s) => tilts(s, -4),
    },
  },
  {
    shot: 19,
    line: "Um... the last door is an oven.",
    pose: {
      tail: TAILS.low,
      ...{ facing: "down", mood: "worried", gaze: "right", mouth: "eek" },
      ...{ arms: both(FRONT.belly, FRONT.out), turned: EARS_FLAT },
      act: small,
    },
  },
  {
    shot: 26,
    line: "(backs away, one nut held to its chest)",
    pose: {
      tail: TAILS.low,
      // (Its brows go up in the middle: from the side "worried" reads cross.)
      ...{ facing: "left", mood: "surprised", afraid: true, mouth: "eek" },
      arms: [
        arm("armL", TO_ITS_CHEST.far),
        { ...arm("armR", TO_ITS_CHEST.near), nut: ONE_NUT },
      ],
      legs: PLANTED,
      act(s) {
        small(s);
        bows(s, -6);
        earsBack(s, 0.45);
      },
    },
  },
  {
    shot: 35,
    line: "Sorry, sorry, SORRY! (winds up)",
    pose: {
      tail: TAILS.counters,
      ...{ facing: "left", mood: "hurt", mouth: "agape" },
      arms: [
        arm("armL", { upper: 70, fore: 96 }),
        {
          ...arm("armR", { upper: -48, fore: -58 }),
          ...{ nut: ONE_NUT, layer: "over" },
        },
      ],
      legs: PLANTED,
      act(s) {
        s.shut(1);
        leansBack(s, 2);
        bows(s, 31);
        earsBack(s, 0.3);
      },
    },
  },
  {
    shot: 35,
    line: "(lets go)",
    pose: {
      tail: TAILS.streams,
      ...{ facing: "left", mood: "hurt", mouth: "agape" },
      arms: [
        arm("armL", SIDE.farBehind),
        { ...arm("armR", { upper: 86, fore: 118 }), layer: "over" },
      ],
      legs: PLANTED,
      act(s) {
        s.shut(1);
        leansBack(s, -14);
        bows(s, -4);
        earsBack(s, 0.35);
      },
    },
  },
  {
    shot: 39,
    line: "(the box lands in its arms)",
    pose: {
      tail: TAILS.counters,
      ...{ facing: "left", mood: "hurt", mouth: "eek" },
      ...{ arms: UNDER_THE_END, legs: PLANTED, box: IN_ITS_ARMS },
      act(s) {
        s.shut(1);
        leansBack(s, 9);
        bows(s, -27);
        earsBack(s, 0.4);
        s.squash(1.05, 0.95);
      },
    },
  },
  {
    shot: 40,
    line: "Was I brave? My eyes were closed.",
    pose: {
      tail: TAILS.pleased,
      ...{ facing: "left", mood: "surprised", mouth: "small" },
      ...{ arms: UNDER_THE_END, legs: PLANTED, box: IN_ITS_ARMS },
      act(s) {
        leansBack(s, 5);
        bows(s, -18);
      },
    },
  },
  {
    shot: 42.5,
    line: "(looks round, the box still in its paws)",
    pose: {
      tail: TAILS.pleased,
      ...{ facing: "down", mood: "surprised", mouth: "small" },
      // (The box stays where it is caught; only it turns, one paw under it.)
      arms: [
        arm("armL", { upper: 74, fore: 92 }),
        arm("armR", { upper: 20, fore: 96 }),
      ],
      box: { ...IN_ITS_ARMS, by: ["armL"] },
    },
  },
  {
    shot: 50,
    line: "...It was melting.",
    pose: {
      tail: TAILS.low,
      ...{ facing: "down", mood: "ashamed" },
      arms: both({ upper: 84, fore: 104 }),
      ...{ turned: EARS_FLAT, box: { x: 0, up: 30, before: true } },
      act: small,
    },
  },
  {
    shot: 53,
    line: "...What shady guy?",
    pose: {
      tail: TAILS.low,
      ...{ facing: "down", mood: "worried", gaze: "right", mouth: "small" },
      ...{ arms: both(FRONT.belly), turned: EARS_LOW },
      act: small,
    },
  },
  {
    shot: 56,
    line: "(turned to the wall)",
    pose: { tail: TAILS.low, facing: "up", mood: "normal" },
  },
  {
    shot: 61,
    line: "...Number eight.",
    pose: {
      tail: TAILS.stiff,
      ...{ facing: "left", mood: "surprised", mouth: "small" },
      arms: both(SIDE.farHangs, SIDE.hangs),
      act(s) {
        leansBack(s, 5);
        bows(s, 9);
        earsBack(s, 0.4);
      },
    },
  },
];
