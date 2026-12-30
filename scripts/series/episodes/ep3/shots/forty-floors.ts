/** Shots 3 to 8: up from the fortieth floor, and what may have come after
 *  them. Voltkit bounces; Pyranda can't stand. */
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { hangingLegs } from "../../../engine/legs";
import { TAILS } from "../../../engine/tail-poses";
import { bows, leansBack, tilts } from "../../ep2/cast/leaning";
import { HEAD_PARTS, raisedHead } from "../props/raised-head";
import { facing, lowBy } from "../roof/views";
import type { RoofShot } from "./shot";

/** The row they stand in, before the stairs' door. */
const Y = -1.7;
const OPEN = { stairsDoor: 1 } as const;
/** Where Pyranda let go of it, from its crawl to the shut door. */
export const BAG = { x: -5.5, y: Y + 0.12, up: 0 } as const;
const ON_HEAD = { onHead: true } as const;
/** Where the two are from shot 4 until they change places at the end of 7, and
 *  where they are then. */
const FIRST = { pyranda: -4.75, voltkit: -3.6 } as const;
export const SWAPPED = {
  pyranda: { x: -3.92, y: Y, up: 0 },
  voltkit: { x: -4.82, y: -2.05, up: 0 },
} as const;
/** The camera of shot 8, which 7 ends with. */
export const BOTH_AT_THE_DOOR = facing(-4.42, 2.6, { y: Y, horizon: 560 });
/** From the front, its ears down, in radians. */
const EARS_LOW = { ears: 0.4 } as const;

export const FORTY_FLOORS: readonly RoofShot[] = [
  {
    shot: 3,
    lens: facing(-3.1, 5.6, { y: -2, horizon: 830 }),
    state: OPEN,
    staged: () => ({
      who: [
        {
          ...{ id: "voltkit", facing: "down" },
          ...{ at: { x: -4.75, y: -1.75, up: 0.16 }, legs: hangingLegs(1, 3) },
          ...{ mood: "happy", mouth: "agape", tail: TAILS.pleased },
          ...{ arms: both(FRONT.balances), box: ON_HEAD },
        },
      ],
    }),
  },
  {
    shot: 4,
    lens: facing(-4.42, 2.8, { y: Y, horizon: 560 }),
    state: OPEN,
    staged: ({ bagOnFloor }) => ({
      who: [
        {
          ...{ id: "pyranda", facing: "right", tilt: 78 },
          ...{ at: { x: -4.75, y: Y + 0.2, up: -0.27 }, layer: 2 },
          ...{ mood: "hurt", says: "round", tail: TAILS.low },
          arms: [
            arm("armL", { upper: 96, fore: 128 }),
            arm("armR", { upper: 60, fore: 100 }),
          ],
          ...{ without: HEAD_PARTS, before: [raisedHead(-62)] },
        },
        {
          ...{ id: "voltkit", facing: "left" },
          ...{ at: { x: FIRST.voltkit, y: Y, up: 0.14 } },
          ...{ mood: "happy", mouth: "open", tail: TAILS.pleased },
          ...{ arms: both(SIDE.farReaches, SIDE.reaches), box: ON_HEAD },
        },
      ],
      things: [bagOnFloor({ x: -5.42, y: Y + 0.3, up: 0 }, -12)],
    }),
  },
  {
    // From above, or the landing's edge hides the steps.
    shot: 5,
    lens: {
      ...lowBy({ x: -4.36, y: 0.7, up: 2.1 }, 2.55, Y, 330),
      middle: { x: 525, y: 330 },
    },
    state: OPEN,
    staged: ({ bagOnFloor }) => ({
      things: [bagOnFloor(BAG, -12)],
      who: [
        {
          ...{ id: "pyranda", facing: "up", sits: 1 },
          ...{ at: { x: FIRST.pyranda, y: Y + 0.05, up: 0 }, tail: TAILS.low },
          ...{ arms: both(FRONT.lap), turned: EARS_LOW },
          act: (s) => tilts(s, -5),
        },
        {
          ...{ id: "voltkit", facing: "left" },
          ...{ at: { x: FIRST.voltkit, y: Y, up: 0 }, tail: TAILS.pleased },
          ...{ mood: "happy", mouth: "shut", box: ON_HEAD },
          arms: both(SIDE.farHangs, SIDE.hangs),
        },
      ],
    }),
  },
  {
    shot: 6,
    lens: facing(-4.36, 2.95, { y: Y, horizon: 560 }),
    state: OPEN,
    staged: ({ bagOnFloor }) => ({
      things: [bagOnFloor(BAG, -12)],
      who: [
        {
          ...{ id: "pyranda", facing: "right", sits: 1 },
          ...{ at: { x: FIRST.pyranda, y: Y, up: 0 }, tail: TAILS.low },
          ...{ mood: "worried", gaze: "up", mouth: "small" },
          act: (s) => bows(s, -8),
        },
        {
          ...{ id: "voltkit", facing: "down" },
          ...{ at: { x: FIRST.voltkit, y: Y, up: 0 }, tail: TAILS.pleased },
          ...{ mood: "happy", says: "wide" },
          ...{ arms: both(FRONT.up, FRONT.hip), box: ON_HEAD },
        },
      ],
    }),
  },
  {
    shot: 7,
    lens: facing(-4.95, 1.9, { y: Y, horizon: 480 }),
    state: OPEN,
    staged: ({ bagOnFloor }) => ({
      things: [bagOnFloor(BAG, -12)],
      who: [
        {
          ...{ id: "pyranda", facing: "down", sits: 1 },
          ...{ at: { x: FIRST.pyranda, y: Y, up: 0 }, tail: TAILS.low },
          ...{ mood: "worried", gaze: "left", says: "half" },
          ...{ arms: both(FRONT.lap), turned: EARS_LOW },
          act: (s) => tilts(s, -4),
        },
        // Out of the picture until it comes to shut the door.
        {
          ...{ id: "voltkit", facing: "left" },
          ...{ at: { x: FIRST.voltkit, y: Y, up: 0 }, tail: TAILS.pleased },
          ...{ mood: "happy", mouth: "shut", box: ON_HEAD },
          arms: both(SIDE.farHangs, SIDE.hangs),
        },
      ],
    }),
  },
  {
    shot: 8,
    lens: BOTH_AT_THE_DOOR,
    state: { stairsDoor: 0.22 },
    staged: ({ bagOnFloor }) => ({
      things: [bagOnFloor(BAG, -12)],
      who: [
        {
          ...{ id: "voltkit", facing: "down" },
          ...{ at: SWAPPED.voltkit, tail: TAILS.pleased },
          ...{ mood: "happy", mouth: "forced" },
          ...{ arms: both(FRONT.hip, FRONT.belly), box: ON_HEAD },
          act(s) {
            leansBack(s, 5);
            tilts(s, 6);
          },
        },
        {
          ...{ id: "pyranda", facing: "left", sits: 1 },
          ...{ at: SWAPPED.pyranda, tail: TAILS.low },
          ...{ mood: "worried", mouth: "shut" },
          act: (s) => bows(s, -4),
        },
      ],
    }),
  },
];
