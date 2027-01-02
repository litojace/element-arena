/** Shots 3 to 8: up from the fortieth floor, and what may have come after
 *  them. Voltkit bounces; Pyranda can't stand. */
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { FRAME } from "../../../engine/camera";
import { mix } from "../../../engine/time";
import { TAILS } from "../../../engine/tail-poses";
import { bows, leansBack, tilts } from "../../ep2/cast/leaning";
import type { Lens } from "../../ep2/kitchen/lens";
import { HEAD_PARTS, raisedHead } from "../props/raised-head";
import { facing, lowBy } from "../roof/views";
import { hipToTheDoor } from "./hip-to-the-door";
import type { RoofShot } from "./shot";

/** The row they stand in, before the stairs' door. */
const Y = -1.7;
const OPEN = { stairsDoor: 1 } as const;
/** Where Pyranda lets go of it at the end of its crawl; there it stays until the
 *  door is shut. */
export const BAG = { x: -5.38, y: Y + 0.42, up: 0 } as const;
const ON_HEAD = { onHead: true } as const;
/** Where the two are from shot 4 until they change places at the end of 7, and
 *  where they are then. */
export const FIRST = {
  // (Past the open door's edge: nearer to the wall it would be in the leaf.)
  pyranda: { x: -4.75, y: Y + 0.25, up: 0 },
  voltkit: { x: -3.6, y: Y, up: 0 },
} as const;
export const SWAPPED = {
  pyranda: { x: -3.38, y: Y, up: 0 },
  voltkit: hipToTheDoor(1),
} as const;
/** The camera of shot 8, which 7 ends with. */
export const BOTH_AT_THE_DOOR = facing(-4.24, 2.9, { y: Y, horizon: 560 });
/** Shot 5's camera. From above, or the landing's edge hides the steps; and from
 *  the left, so that the black doorway is before Pyranda's eyes, not behind its
 *  head. */
const FROM_THE_LEFT = { x: -6.6, y: 0.7, up: 2.1 } as const,
  SHOT_5 = { middle: -4.52, wide: 2.75, horizon: 330 } as const;
const PAST_ITS_FACE: Lens = {
  ...lowBy(FROM_THE_LEFT, SHOT_5.wide, Y, SHOT_5.horizon),
  middle: {
    x: FRAME.width * (0.5 - (SHOT_5.middle - FROM_THE_LEFT.x) / SHOT_5.wide),
    y: SHOT_5.horizon,
  },
};
/** From the front, its ears down, in radians. */
const EARS_LOW = { ears: 0.4 } as const;

/** Shot 3: where it leaps from, and where it comes down: past the open door,
 *  where shot 4 finds it. */
export const IN_THE_DOOR = { x: -5.02, y: -2.28 } as const;
const COMES_DOWN = { x: -4.12, y: -1.5, up: 0 } as const;
/** The whole roof as the door bangs; then nearer, with Voltkit. */
const WHOLE_ROOF = { at: -3.1, wide: 5.6, horizon: 830 },
  WITH_IT = { at: -3.75, wide: 3.5, horizon: 760 };
export const comesNearer = (k: number) =>
  facing(
    mix(WHOLE_ROOF.at, WITH_IT.at, k),
    // (So much larger each moment, not so many units less.)
    WHOLE_ROOF.wide * (WITH_IT.wide / WHOLE_ROOF.wide) ** k,
    { y: -2, horizon: mix(WHOLE_ROOF.horizon, WITH_IT.horizon, k) },
  );

export const FORTY_FLOORS: readonly RoofShot[] = [
  {
    shot: 3,
    lens: comesNearer(1),
    state: OPEN,
    staged: () => ({
      who: [
        {
          ...{ id: "voltkit", facing: "down" },
          ...{ at: COMES_DOWN, tail: TAILS.pleased },
          ...{ mood: "happy", says: "wide" },
          ...{ arms: both(FRONT.up), box: ON_HEAD },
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
          ...{ at: { x: -4.75, y: Y + 0.2, up: -0.32 } },
          ...{ mood: "hurt", says: "round", tail: TAILS.low },
          arms: [
            arm("armL", { upper: 96, fore: 128 }),
            arm("armR", { upper: 60, fore: 100 }),
          ],
          ...{ without: HEAD_PARTS, before: [raisedHead(-62)] },
        },
        {
          ...{ id: "voltkit", facing: "left" },
          ...{ at: FIRST.voltkit },
          ...{ mood: "happy", mouth: "open", tail: TAILS.pleased },
          ...{ arms: both(SIDE.farReaches, SIDE.reaches), box: ON_HEAD },
        },
      ],
      things: [bagOnFloor({ x: -5.42, y: Y + 0.3, up: 0 }, -12)],
    }),
  },
  {
    shot: 5,
    lens: PAST_ITS_FACE,
    state: OPEN,
    staged: ({ bagOnFloor }) => ({
      things: [bagOnFloor(BAG, -12)],
      who: [
        {
          ...{ id: "pyranda", facing: "left", sits: 1 },
          ...{ at: FIRST.pyranda, tail: TAILS.low },
          ...{ mood: "worried", gaze: "left" },
          arms: both(SIDE.farHangs, SIDE.hangs),
        },
        {
          ...{ id: "voltkit", facing: "left" },
          ...{ at: FIRST.voltkit, tail: TAILS.pleased },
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
          ...{ at: FIRST.pyranda, tail: TAILS.low },
          ...{ mood: "worried", gaze: "up", mouth: "small" },
          act: (s) => bows(s, -8),
        },
        {
          ...{ id: "voltkit", facing: "down" },
          ...{ at: FIRST.voltkit, tail: TAILS.pleased },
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
          ...{ at: FIRST.pyranda, tail: TAILS.low },
          ...{ mood: "worried", gaze: "left", says: "half" },
          ...{ arms: both(FRONT.lap), turned: EARS_LOW },
          act: (s) => tilts(s, -4),
        },
        // Out of the picture until it comes to shut the door.
        {
          ...{ id: "voltkit", facing: "left" },
          ...{ at: FIRST.voltkit, tail: TAILS.pleased },
          ...{ mood: "happy", mouth: "shut", box: ON_HEAD },
          arms: both(SIDE.farHangs, SIDE.hangs),
        },
      ],
    }),
  },
  {
    shot: 8,
    lens: BOTH_AT_THE_DOOR,
    state: OPEN,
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
