/**
 * Cindrake with the box, and with the nut over the small cake. Where its paws,
 * its body and the box are comes from the posing puppets
 * (puppet/poses/ep2-2a, 2b, 3 and 8b); from the side it faces the oven.
 */
import type { MoveStage } from "../../../../../apps/client/src/animation/champion-moves";
import { arm, SIDE } from "../../../engine/arm-poses";
import { ANKLE_FLAT, type LegPose } from "../../../engine/legs";
import { BARE_CAKE, BENCH } from "../kitchen-map";
import { TAILS } from "../../../engine/tail-poses";
import type { Actor } from "./actors";
import type { LinePose } from "./cindrake-poses";

/** Its body leans back by so many degrees, whichever way it faces; ahead if
 *  below 0. */
const leansBack = (s: MoveStage, degrees: number) =>
  s.spin((-s.side * degrees * Math.PI) / 180);
/** Its head bows by so many degrees more than its body. */
const bows = (s: MoveStage, degrees: number) => {
  s.p.head.rotation += (s.side * degrees * Math.PI) / 180;
};
/** Both arms spread over the box's near end, the paws on its lid's edge. */
const OVER_THE_END = [
  arm("armL", { upper: 72, fore: 108 }),
  arm("armR", { upper: 60, fore: 98 }),
];
/** A short quick step, its body leaning back over the near leg: hips and
 *  ankles in rig units, facing left. */
const RUNNING: readonly LegPose[] = [
  {
    ...{ leg: "legL", hip: { x: -1.6, y: -8.4 }, foot: { x: -8, y: -4.4 } },
    ...{ toes: -1, sole: 0.35 },
  },
  {
    ...{
      leg: "legR",
      hip: { x: 2.6, y: -7.6 },
      foot: { x: 4.8, y: ANKLE_FLAT },
    },
    ...{ toes: -1, sole: 0, near: true, down: true },
  },
];
/** One from the bag, on its open paw. */
const ONE_NUT = { big: 1, sunk: 0.3 } as const;
const LEANED_ON = { x: -43, up: 0 } as const;

export const CINDRAKE_WITH_THE_BOX: readonly LinePose[] = [
  {
    shot: 21,
    line: "(leans in: mine)",
    pose: {
      ...{ facing: "left", mood: "determined", mouth: "forced" },
      ...{ arms: OVER_THE_END, box: LEANED_ON },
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
      ...{ arms: OVER_THE_END, box: LEANED_ON, flame: 0.8 },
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
        arm("armL", { upper: 34, fore: 76 }),
        arm("armR", { upper: 24, fore: 70 }),
      ],
      legs: RUNNING,
      box: { x: -48, up: 32, tip: -27 },
      ...{ flame: 1.2, tail: TAILS.streams },
      act(s) {
        leansBack(s, 25);
        bows(s, -27);
        s.move(0, -3);
      },
    },
  },
  {
    shot: 30,
    line: "(shoves the box)",
    pose: {
      ...{ facing: "left", mood: "determined", mouth: "flat" },
      arms: [
        arm("armL", { upper: 58, fore: 82 }),
        arm("armR", { upper: 66, fore: 94 }),
      ],
      box: { x: -47, up: 0 },
      ...{ flame: 1.2, tail: TAILS.counters },
      act: (s) => leansBack(s, -7),
    },
  },
  {
    shot: 45,
    line: "(the nut, over the small cake)",
    from: "B",
    at: { x: BARE_CAKE.x, y: BARE_CAKE.y + 0.33, up: BENCH.tall },
    pose: {
      ...{ facing: "right", mood: "happy", mouth: "own" },
      arms: [
        arm("armL", SIDE.farBehind),
        { ...arm("armR", { upper: 42, fore: 76 }), nut: ONE_NUT },
      ],
      tail: TAILS.pleased,
      act: (s) => leansBack(s, -4),
    } satisfies Omit<Actor, "id" | "at">,
  },
];
