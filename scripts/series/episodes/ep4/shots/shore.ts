/** Shots 1 to 6: the cold open, the shore, and the first steps on the ice. */
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { bows, leansBack, tilts } from "../../ep2/cast/leaning";
import { upright } from "../../ep3/roof/placed-art";
import type { Actor } from "../../ep3/cast/roof-actors";
import { armsUnder, FLOWER } from "../cast/ink-under-ice";
import { facing } from "../lake/views";
import type { LakeProps } from "../props/lake-props";
import { armOver } from "../props/arm-over";
import { paintRopeEnd } from "../props/rope-end";
import type { LakeShot } from "./shot";
import { toeOut } from "./walking";

/** Where Pyranda stands in the cold open, and again in shot 10. */
export const ALONE = { x: 8.1, y: 0, up: 0 } as const;
/** Down 15 degrees, so that all of its reflection and eight arms are seen. */
export const MIRROR = facing(ALONE.x, 2.08, { feet: 760, down: 15 });
const EARS_LOW = { ears: 0.4 } as const;
const VOLTKIT = { x: 0.2, y: 0, up: 0 } as const;

/** From 4 on, as the desk measured it (ep4-stop): upright at the box's left
 *  end, its mitt on the rope's bow at the near corner. */
const holdsItBack = (hat: LakeProps["hat"], x: number): Actor => ({
  ...{ id: "voltkit", facing: "down", at: { x, y: 0, up: 0 } },
  ...{ mouth: "agape", tail: TAILS.pleased },
  arms: [arm("armL", FRONT.hangs), arm("armR", { upper: 74, fore: 128 })],
  box: { x: 48, up: 0 },
  before: [armOver("armR", 14.2), hat.front],
});
/** On the ice before everybody, small and far back at the right (4). */
const THERE_FIRST: Actor = {
  ...{ id: "mossloth", facing: "right", leaves: true },
  ...{ at: { x: 1.95, y: -5.4, up: 0 } },
};
const STEPS_OUT = facing(0.62, 2.7, { feet: 1090, down: 5 });

export const SHORE: readonly LakeShot[] = [
  {
    shot: 1,
    lens: MIRROR,
    staged: ({ bag }) => ({
      under: armsUnder(ALONE, FLOWER),
      who: [
        {
          ...{ id: "pyranda", facing: "down", at: ALONE },
          ...{ mood: "worried", gaze: "down", mouth: "small" },
          ...{
            turned: EARS_LOW,
            tail: TAILS.stiff,
            hugs: bag.front,
            // (Drawn once, over the bag.)
            without: ["armR"],
            before: [armOver("armR")],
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
    lens: STEPS_OUT,
    staged: ({ hat }) => ({ who: [THERE_FIRST, holdsItBack(hat, 0.3)] }),
  },
  {
    // Before that: it carries the box onto the ice.
    ...{ shot: 4, moment: "a" },
    lens: STEPS_OUT,
    staged: ({ hat }) => ({
      who: [
        THERE_FIRST,
        {
          ...{ id: "voltkit", facing: "right", at: VOLTKIT },
          ...{ says: "wide", tail: TAILS.counters },
          arms: both({ upper: 74, fore: 100 }, { upper: 62, fore: 96 }),
          before: [hat.right],
          box: { x: 50, up: 6, tip: -2 },
          act: (s) => {
            leansBack(s, 17);
            bows(s, -4);
          },
        },
      ],
      things: [
        (lens) => [
          upright(
            lens,
            paintRopeEnd([
              ...([
                [14, -40],
                [2, -30],
                [-12, -16],
                [-24, -5],
                [-40, 0],
                [-58, 1],
                [-74, -1],
              ] as const),
            ]),
            { at: VOLTKIT, layer: -1 },
          ),
        ],
      ],
    }),
  },
  {
    shot: 5,
    lens: facing(0.42, 2.75, { feet: 1090, down: 5 }),
    staged: ({ hat, bag }) => ({
      who: [
        {
          ...{ id: "pyranda", facing: "right", legs: toeOut(12.5) },
          at: { x: -0.36, y: 0, up: 0.02 },
          ...{ mood: "worried", gaze: "down", says: "half" },
          ...{ tail: TAILS.stiff, behind: [bag.walking] },
          arms: [arm("armL", SIDE.farHolds), arm("armR", SIDE.behind)],
          // (The rig lets a head tilt only a little: all of it leans over.)
          act: (s) => {
            leansBack(s, -11);
            bows(s, 8);
          },
        },
        holdsItBack(hat, 0.74),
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
          act: (s) => tilts(s, -8),
        },
      ],
    }),
  },
];
