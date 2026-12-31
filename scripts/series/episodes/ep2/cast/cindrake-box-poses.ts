/**
 * Cindrake with the box, and with the nut over the small cake. Where its paws,
 * its body and the box are comes from the posing puppets
 * (puppet/poses/ep2-2a, 2b, 3 and 8b); from the side it faces the oven.
 */
import { AS_IN_THE_BAG } from "./held-nut";
import { arm, SIDE } from "../../../engine/arm-poses";
import { ANKLE_FLAT, type LegPose } from "../../../engine/legs";
import { BARE_CAKE, BENCH } from "../kitchen-map";
import { TAILS } from "../../../engine/tail-poses";
import type { Actor } from "./actors";
import { bows, leansBack } from "./leaning";
import type { LinePose } from "./line-pose";

/** Both arms spread over the box's near end, the paws on its lid's edge. */
const OVER_THE_END = [
  arm("armL", { upper: 72, fore: 108 }),
  arm("armR", { upper: 60, fore: 98 }),
];
/** Driving a barrow: the far leg comes through off the ground, the near one
 *  pushes off behind. Hips and ankles in rig units, facing left. */
const DRIVING: readonly LegPose[] = [
  {
    ...{ leg: "legL", hip: { x: -5, y: -8.6 }, foot: { x: -10.4, y: -4.6 } },
    ...{ toes: -1, sole: 0.3 },
  },
  {
    ...{ leg: "legR", hip: { x: 3.4, y: -8.6 }, foot: { x: 9.4, y: -3.2 } },
    ...{ toes: -1, sole: -0.45, near: true, down: true },
  },
];
/** Braced: the far foot under it, the near one flat, well behind. */
const BRACED: readonly LegPose[] = [
  {
    ...{ leg: "legL", hip: { x: -9, y: -8.4 } },
    ...{ foot: { x: -6.5, y: ANKLE_FLAT }, toes: -1, sole: 0 },
  },
  {
    ...{ leg: "legR", hip: { x: 1, y: -8 } },
    ...{ foot: { x: 8.6, y: ANKLE_FLAT }, toes: -1, sole: 0 },
    ...{ near: true, down: true },
  },
];
/** One from the bag, on its open paw. */
const ONE_NUT = { big: AS_IN_THE_BAG, sunk: 0.3 } as const;
/** Its spoon stays in its near fist, which holds the lid as well. */
const IN_ITS_FIST = { arm: "armR", turn: -104 } as const;
const LEANED_ON = { x: -43, up: 0 } as const;

export const CINDRAKE_WITH_THE_BOX: readonly LinePose[] = [
  {
    shot: 21,
    line: "(leans in: mine)",
    pose: {
      ...{ facing: "left", mood: "determined", mouth: "forced" },
      ...{ arms: OVER_THE_END, box: LEANED_ON, spoon: IN_ITS_FIST },
      act(s) {
        leansBack(s, -4);
        bows(s, 4);
      },
    },
  },
  {
    shot: 23,
    line: "...Angry butter.",
    pose: {
      ...{ facing: "left", mood: "surprised", mouth: "small" },
      ...{ arms: OVER_THE_END, box: LEANED_ON, spoon: IN_ITS_FIST },
      flame: 0.8,
      act(s) {
        leansBack(s, -4);
        bows(s, 12);
        s.squash(1.03, 0.95);
      },
    },
  },
  {
    shot: 24,
    line: "Into the oven! (bolts)",
    pose: {
      ...{ facing: "left", mood: "determined", mouth: "agape" },
      arms: [
        arm("armL", { upper: 78, fore: 92 }),
        arm("armR", { upper: 84, fore: 86 }),
      ],
      legs: DRIVING,
      // (A barrow: its far edge scrapes along, both paws lift the near one.
      //  Its head is back, so that the whole number is seen.)
      box: { x: -50, up: 0, tip: -1.5, on: "far", turned: 20 },
      // (In its near fist, over the lid: the number under it is clear.)
      spoon: { arm: "armR", turn: -72 },
      ...{ flame: 1.2, tail: TAILS.streams },
      act(s) {
        leansBack(s, -17);
        bows(s, -36);
        s.move(-3.5, 0.2);
      },
    },
  },
  {
    shot: 25.5,
    line: "That's what butter WOULD say!",
    pose: {
      ...{ facing: "left", mood: "determined", mouth: "open" },
      ...{ gaze: "down-left", stares: true },
      arms: [
        arm("armL", { upper: 78, fore: 92 }),
        // (Held out over the lid for the rap, one line from its shoulder to the
        //  bowl, under its jaw.)
        arm("armR", { upper: 98, fore: 98 }),
      ],
      spoon: { arm: "armR", turn: -76, beforeHead: true },
      legs: DRIVING,
      box: { x: -59.5, up: 0, by: ["armL"] },
      ...{ flame: 1.25, tail: TAILS.streams },
      act(s) {
        // (Its head is held back, clear of that arm, and its brow is down.)
        leansBack(s, 4);
        bows(s, -9);
        s.move(-3.5, 0.2);
      },
    },
  },
  {
    shot: 30,
    line: "(shoves the box)",
    pose: {
      ...{ facing: "left", mood: "determined", mouth: "flat" },
      arms: [
        arm("armL", { upper: 74, fore: 98 }),
        arm("armR", { upper: 72, fore: 100 }),
      ],
      legs: BRACED,
      box: { x: -51, up: 0 },
      ...{ flame: 1.2, tail: TAILS.counters },
      act(s) {
        leansBack(s, -13);
        bows(s, -17);
        s.move(-4.5, 0);
      },
    },
  },
  {
    shot: 45,
    line: "(the nut, over the small cake)",
    // (On the cake's far side: its flame is before the dark wall, not the big
    //  cake.)
    from: "B",
    at: { x: BARE_CAKE.x, y: BARE_CAKE.y - 0.33, up: BENCH.tall },
    pose: {
      ...{ facing: "left", mood: "happy", mouth: "own" },
      arms: [
        arm("armL", SIDE.farBehind),
        { ...arm("armR", { upper: 42, fore: 76 }), nut: ONE_NUT },
      ],
      // (The bench ends behind it.)
      tail: { ...TAILS.pleased, edge: 19 },
      act: (s) => leansBack(s, -4),
    } satisfies Omit<Actor, "id" | "at">,
  },
];
