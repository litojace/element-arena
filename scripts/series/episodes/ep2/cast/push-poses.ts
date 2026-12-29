/**
 * Two against each other over the box, on their way to the oven: Cindrake
 * pushes from the right and sees nothing, Voltkit holds against it from the
 * fire's side. Measured with the puppets (puppet/poses/ep2-14, 15 and 16).
 */
import { arm, both, FRONT } from "../../../engine/arm-poses";
import { ANKLE_FLAT, type LegPose } from "../../../engine/legs";
import { TAILS } from "../../../engine/tail-poses";
import { BENCH, BOX, onBench } from "../kitchen-map";
import type { Actor } from "./actors";
import { bows, leansBack } from "./leaning";

/** From the middle of the box to its hips, in units. */
const CINDRAKE_BEHIND = BOX.wide / 2 + 0.16,
  VOLTKIT_BEFORE = BOX.wide / 2 + 0.175;

/** Six apart at the ankle: its legs are short, so a push is no stride. */
const BRACED: readonly LegPose[] = [
  {
    ...{ leg: "legL", hip: { x: -5, y: -8.4 } },
    ...{ foot: { x: -3, y: ANKLE_FLAT }, toes: -1, sole: 0 },
  },
  {
    ...{ leg: "legR", hip: { x: 3, y: -8 } },
    ...{ foot: { x: 8.6, y: ANKLE_FLAT }, toes: -1, sole: -0.25 },
    ...{ near: true, down: true },
  },
];
/** Both fists on the lid's end, the spoon still in the near one, its nose
 *  pressed to the lid's edge and its eyes shut. `box`: the box's middle. */
export const pushes = (box: number): Actor => ({
  ...{ id: "cindrake", facing: "left", mood: "determined", mouth: "forced" },
  at: onBench(box + CINDRAKE_BEHIND),
  arms: [
    arm("armL", { upper: 84, fore: 98 }),
    arm("armR", { upper: 80, fore: 90 }),
  ],
  spoon: { arm: "armR", turn: 98 },
  legs: BRACED,
  box: { x: -100 * CINDRAKE_BEHIND, up: 0 },
  ...{ flame: 1.1, tail: TAILS.counters },
  act(s) {
    s.shut(1);
    leansBack(s, -13);
    bows(s, 0);
  },
});

/** Its soles on the flour, one a little before the other. */
const HOLDS_ON: readonly LegPose[] = [
  {
    ...{ leg: "legL", hip: { x: -1, y: -8.4 } },
    ...{ foot: { x: 1, y: ANKLE_FLAT }, toes: 1, sole: 0 },
  },
  {
    ...{ leg: "legR", hip: { x: -4, y: -8 } },
    ...{ foot: { x: -9, y: ANKLE_FLAT }, toes: 1, sole: 0.25 },
    ...{ near: true, down: true },
  },
];
/** Up behind its back, clear of its head and of any fire. */
const TAIL_UP = { bends: [20, 34, 52, 74, 92, 98, 98] } as const;
/** From the side, all its weight against the lid's left end. */
export const holds = (box: number): Actor => ({
  ...{ id: "voltkit", facing: "right", mood: "surprised", mouth: "agape" },
  at: { ...onBench(box - VOLTKIT_BEFORE), y: BENCH.lane + 0.02 },
  arms: [
    arm("armL", { upper: 94, fore: 100 }),
    arm("armR", { upper: 86, fore: 94 }),
  ],
  ...{ legs: HOLDS_ON, tail: TAIL_UP, floured: 1 },
  act(s) {
    leansBack(s, -12);
    bows(s, -16);
  },
});
/** The same from over its back, where the box stands by itself: nearer to us by
 *  as much as brings its fists to the lid. */
export const pushesFromBehind = (box: number): Actor => {
  const it = pushes(box);
  return { ...it, at: { ...it.at, y: it.at.y + 0.03 }, box: undefined };
};
/** From over Cindrake's back: behind the box, both mitts on its lid. */
export const holdsBehind = (box: number): Actor => ({
  ...{ id: "voltkit", facing: "down", mood: "surprised", mouth: "agape" },
  at: onBench(box - 0.55),
  arms: both(FRONT.hangs),
  ...{ tail: { bends: [-10, -4, 0, 8, 20] }, floured: 1 },
  rim: { from: 180, wide: 70, color: "#ff8a4a", power: 0.8 },
});
/** Its face to us: its shoulder to the box, both mitts on it, its heels to the
 *  oven. */
export const holdsFacingUs = (box: number): Actor => ({
  ...{ id: "voltkit", facing: "down", mood: "surprised", mouth: "agape" },
  // (Its mitts are on the end that we don't see: the box is before them.)
  at: { ...onBench(box - VOLTKIT_BEFORE - 0.11), y: BENCH.lane - 0.02 },
  arms: [
    arm("armL", { upper: 20, fore: -78 }),
    arm("armR", { upper: 84, fore: 92 }),
  ],
  ...{ tail: { bends: [-6, 14, 56, 86, 94] }, floured: 1 },
  rim: { from: 180, wide: 60, color: "#ff8a4a", power: 0.8 },
  act: (s) => s.spin(0.26),
});
