/** Shots 1 to 6: the cold open, the shore, and the first steps on the ice. */
import { arm, both, FRONT } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { leansBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../../ep3/cast/roof-actors";
import { armsUnder } from "../cast/ink-under-ice";
import { facing } from "../lake/views";
import type { LakeProps } from "../props/lake-props";
import { armOver } from "../props/arm-over";
import { looseRope } from "../props/rope-end";
import type { LakeShot } from "./shot";
import { HUGS_BAG, toeOut, walks } from "./walking";

/** Where Pyranda stands in the cold open, and again in shot 10. */
export const ALONE = { x: 8.1, y: 0, up: 0 } as const;
/** Down 15 degrees, so that all of its reflection and eight arms are seen. */
export const MIRROR = facing(ALONE.x, 2.08, { feet: 760, down: 15 });
const EARS_LOW = { ears: 0.4 } as const;
const VOLTKIT = { x: 0.2, y: 0, up: 0 } as const;

/** Shots 4 and 5 are one camera: nothing jumps over the cut. */
const FIRST_STEPS = facing(0.5, 3, { feet: 1080, down: 5 });
/** From 4 on, as the desk measured it (ep4-stop): upright at the box's left
 *  end, its mitt on the rope's bow at the near corner. */
const holdsItBack = (hat: LakeProps["hat"]): Actor => ({
  ...{ id: "voltkit", facing: "down", at: { x: 0.62, y: 0, up: 0 } },
  ...{ mouth: "agape", tail: TAILS.pleased },
  arms: [arm("armL", FRONT.hangs), arm("armR", { upper: 74, fore: 128 })],
  box: { x: 50, up: 0 },
  before: [looseRope(50), armOver("armR", { from: 14.2 }), hat.front],
});
/** On the ice before everybody, small and far back at the right; it walks on. */
const thereFirst = (at: { x: number; y: number }, k: number): Actor => ({
  ...{ id: "mossloth", facing: "right", leaves: true },
  at: { ...at, up: 0 },
  ...walks("mossloth", k),
});

export const SHORE: readonly LakeShot[] = [
  {
    shot: 1,
    lens: MIRROR,
    staged: ({ bag }) => ({
      under: armsUnder(ALONE),
      who: [
        {
          ...{ id: "pyranda", facing: "down", at: ALONE },
          ...{ mood: "ashamed", gaze: "down", mouth: "small" },
          ...{
            turned: EARS_LOW,
            tail: TAILS.stiff,
            hugs: bag.front,
          },
          arms: [
            arm("armL", { upper: 78, fore: 122 }),
            arm("armR", { upper: 46, fore: 8 }),
          ],
          // Its chin on its collar: it looks down.
          act: (s) => {
            s.p.head.y += 3.4;
          },
        },
      ],
    }),
  },
  {
    shot: 3,
    lens: facing(-0.7, 4.7, { feet: 1180, down: 6 }),
    staged: () => ({ who: [], doorAt: { x: 1.9, y: -17 } }),
  },
  {
    shot: 4,
    lens: FIRST_STEPS,
    staged: ({ hat }) => ({
      who: [thereFirst({ x: 2.05, y: -5.4 }, 0.12), holdsItBack(hat)],
    }),
  },
  {
    // Before that: it carries the box onto the ice.
    ...{ shot: 4, moment: "a" },
    lens: FIRST_STEPS,
    staged: ({ hat }) => ({
      who: [
        thereFirst({ x: 1.9, y: -5.2 }, 0.3),
        {
          ...{ id: "voltkit", facing: "right", at: VOLTKIT },
          ...{ says: "wide", tail: TAILS.counters },
          arms: both({ upper: 74, fore: 100 }, { upper: 62, fore: 96 }),
          before: [looseRope(50, "trails"), hat.right],
          box: { x: 50, up: 6, tip: -2 },
          act: (s) => leansBack(s, 17),
        },
      ],
    }),
  },
  {
    shot: 5,
    lens: FIRST_STEPS,
    staged: ({ hat, bag }) => ({
      who: [
        thereFirst({ x: 2.36, y: -6.6 }, 0.62),
        {
          // One foot on the snow, the other on the ice.
          ...{ id: "pyranda", facing: "right", legs: toeOut(15) },
          at: { x: -0.3, y: 0, up: 0 },
          ...{ mood: "ashamed", gaze: "down", mouth: "small" },
          ...{ tail: TAILS.stiff, hugs: bag.walking },
          arms: HUGS_BAG,
          // (The rig lets a head tilt only a little: all of it leans over.)
          act: (s) => leansBack(s, -9),
        },
        holdsItBack(hat),
      ],
    }),
  },
  {
    shot: 6,
    lens: facing(2.45, 1.5, { y: -1.4, feet: 1130, down: 5 }),
    staged: () => ({
      who: [
        {
          ...{ id: "mossloth", facing: "down", leaves: true },
          at: { x: 2.45, y: -1.4, up: 0 },
          ...{ gaze: "left", says: "round", arms: both(FRONT.hangs) },
          // Its head goes with its eyes.
          act: (s) => tilts(s, -13),
        },
      ],
    }),
  },
];
