/**
 * Two against each other over the box, on their way to the oven: Cindrake
 * pushes from the right and sees nothing, Voltkit holds against it from the
 * fire's side. Measured with the puppets (puppet/poses/ep2-14, 15 and 16).
 */
import { arm, both, FRONT } from "../../../engine/arm-poses";
import { ANKLE_FLAT, type LegPose } from "../../../engine/legs";
import { TAILS } from "../../../engine/tail-poses";
import { mix } from "../../../engine/time";
import { BENCH, BOX, onBench } from "../kitchen-map";
import type { Actor } from "./actors";
import { bows, leansBack } from "./leaning";

/** From the middle of the box to its hips, in units. */
const CINDRAKE_BEHIND = BOX.wide / 2 + 0.165,
  VOLTKIT_BEFORE = BOX.wide / 2 + 0.192;

/** How far the box goes with one shove, in units: as far as a planted foot
 *  goes back under its body. */
export const ONE_SHOVE = 0.118;
/** Its feet `k` shoves on: one stands where it is while the body goes over it,
 *  the other comes forward in the air, by turns. */
const drives = (k: number): readonly LegPose[] => {
  const turn = ((k % 2) + 2) % 2,
    nearStands = turn <= 1,
    part = nearStands ? turn : turn - 1,
    [stands, comes] = [10 * part, 10 * (1 - part)],
    lifts = 3 * Math.sin(Math.PI * part),
    near = nearStands ? stands : comes,
    far = nearStands ? comes : stands;
  return [
    {
      ...{ leg: "legL", hip: { x: -6, y: -8 }, toes: -1 },
      foot: { x: far - 6, y: ANKLE_FLAT - (nearStands ? lifts : 0) },
      sole: -0.02 * far,
    },
    {
      ...{ leg: "legR", hip: { x: 2.5, y: -7.6 }, toes: -1 },
      foot: { x: near + 3, y: ANKLE_FLAT - 0.6 - (nearStands ? 0 : lifts) },
      ...{ sole: -0.045 * near, near: true, down: true },
    },
  ];
};
/** All its might: its eyes squeezed shut. */
export const SQUEEZED = { mood: "hurt", gaze: undefined } as const;
/** An eye open, on the lid, under a hard brow. */
export const GLARES = { mood: "determined", gaze: "down-left" } as const;
/** Both fists on the lid's end, the spoon still in the near one, its nose
 *  pressed to the lid's edge and its eyes squeezed shut. `box`: the box's
 *  middle; `shoves`: how many it has made; `glares`: its eye is open, on the
 *  lid. */
export const pushes = (box: number, shoves = 1, glares = false): Actor => ({
  ...{ id: "cindrake", facing: "left", mouth: "grim" },
  ...(glares ? GLARES : SQUEEZED),
  at: onBench(box + CINDRAKE_BEHIND),
  arms: [
    arm("armL", { upper: 86, fore: 98 }),
    arm("armR", { upper: 82, fore: 90 }),
  ],
  spoon: { arm: "armR", turn: 98 },
  legs: drives(shoves),
  box: { x: -100 * CINDRAKE_BEHIND, up: 0 },
  stares: true,
  ...{ flame: 1.1, tail: TAILS.counters },
  act(s) {
    leansBack(s, -19);
    bows(s, -5);
  },
});

/** Its heels dug in: the near one stretched far behind, toes up. */
const DIGS_IN: readonly LegPose[] = [
  {
    ...{ leg: "legL", hip: { x: 4, y: -7.8 } },
    ...{ foot: { x: 4.5, y: ANKLE_FLAT }, toes: 1, sole: -0.2 },
  },
  {
    ...{ leg: "legR", hip: { x: -1.5, y: -7.2 } },
    ...{ foot: { x: -12.5, y: ANKLE_FLAT - 0.4 }, toes: 1, sole: 0.3 },
    ...{ near: true, down: true },
  },
];
/** From its hips to that heel, in units. */
const HEEL_BEHIND = 0.15;
/** Where the flour is pushed up behind it. */
export const heelOf = (box: number) =>
  onBench(box - VOLTKIT_BEFORE - HEEL_BEHIND, BENCH.lane + 0.03);
/** Up behind its back, clear of its head and of any fire. */
const TAIL_UP = { bends: [20, 34, 52, 74, 92, 98, 98] } as const;
/** All its weight against the box's left end, its back to the fire. */
export const holds = (box: number): Actor => ({
  ...{ id: "voltkit", facing: "right", mood: "determined", mouth: "eek" },
  at: { ...onBench(box - VOLTKIT_BEFORE), y: BENCH.lane + 0.02 },
  arms: [
    arm("armL", { upper: 60, fore: 128 }),
    arm("armR", { upper: 90, fore: 94 }),
  ],
  ...{ legs: DIGS_IN, tail: TAIL_UP, floured: 1 },
  act(s) {
    leansBack(s, -21);
    bows(s, -38);
  },
});
/** The same with the fire at its back, which it looks round at. */
export const holdsAtTheFire = (box: number): Actor => ({
  ...holds(box),
  ...{ mood: "surprised", mouth: "agape", gaze: "left", stares: true },
  whenQuiet: "eek",
  rim: { from: 180, wide: 60, color: "#ff8a4a", power: 0.8 },
  // (Its head thrown back a little: its jaw is clear of the words.)
  act(s) {
    leansBack(s, -17);
    bows(s, -34);
    s.p.head.y -= 1.2;
  },
});
/** So much nearer to its box, which stays, in units: with its head down on the
 *  lid its paws come back a little. */
const CLOSER = 0.013;
/** The box caught, and it bumped its head down behind the lid. */
export function headDownOn(box: number): Actor {
  const it = pushes(box);
  return {
    ...it,
    at: { ...it.at, x: it.at.x - CLOSER },
    box: { x: 100 * (CLOSER - CINDRAKE_BEHIND), up: 0 },
  };
}
/** It snorts at the lid: up from its push so far that its snout is over it, and
 *  its eye on it. `much`: how far it has come up, 0 to 1. */
export const snortsAt = (box: number, shoves = 1, much = 1): Actor => ({
  ...pushes(box, shoves, much > 0.35),
  act(s) {
    leansBack(s, mix(-19, -4, much));
    bows(s, mix(-5, -9, much));
  },
});
/** Its nostrils, there, and how high the lid's near edge is. */
export const noseOf = (box: number) => ({
  ...onBench(box + 0.17, BENCH.lane + 0.02),
  up: BENCH.tall + BOX.tall - 0.03,
  lid: BENCH.tall + BOX.tall - 0.075,
});
/** The same from over its back, where the box stands by itself: nearer to us by
 *  as much as brings its fists to the lid. */
export const pushesFromBehind = (box: number): Actor => {
  const it = pushes(box);
  return { ...it, at: { ...it.at, y: it.at.y + 0.03 }, box: undefined };
};
/** From over Cindrake's back: behind the box, both mitts on its lid. */
export const holdsBehind = (box: number): Actor => ({
  ...{
    id: "voltkit",
    facing: "down",
    mood: "surprised",
    mouth: "agape",
  },
  at: onBench(box - 0.55),
  arms: both(FRONT.hangs),
  ...{ tail: { bends: [-10, -4, 0, 8, 20] }, floured: 1 },
  rim: { from: 180, wide: 70, color: "#ff8a4a", power: 0.8 },
});
/** Those two arms are so much higher than when it is all there, in units. */
const RAISED = 0.05;
/** Of Cindrake no more than its two arms: the picture ends where they begin,
 *  so nothing of the rest is drawn, not a tip of its snout or its flame. */
export const onlyItsArms = (box: number): Actor => ({
  ...pushes(box),
  at: { ...onBench(box + CINDRAKE_BEHIND - 0.012), up: BENCH.tall + RAISED },
  box: { x: -100 * CINDRAKE_BEHIND, up: -100 * RAISED },
  // Their elbows are past the picture's edge, so what shows is two forearms side
  // by side: the near paw on the box's end, the far one over the lid's edge.
  arms: [
    { ...arm("armL", { upper: 128, fore: 92 }), layer: "over" },
    arm("armR", { upper: 58, fore: 94 }),
  ],
  act: undefined,
  ...{ only: ["armL", "armR"], spoon: undefined, legs: undefined },
  tail: undefined,
  flame: 0,
});
