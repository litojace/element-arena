/** Shots 10 to 13: Mossloth comes up dry, and Coilemur has visitors. */
import { both, FRONT, SIDE } from "../../../engine/arm-poses";
import { hangingLegs } from "../../../engine/legs";
import { TAILS } from "../../../engine/tail-poses";
import { bows, tilts } from "../../ep2/cast/leaning";
import { along, BEFORE_THE_ELEVATOR, facing } from "../roof/views";
import { BEFORE_COILEMUR, COILEMUR_AT } from "./before-coilemur";
import type { RoofShot } from "./shot";

const Y = -1;
const ON_HEAD = { onHead: true } as const;

/** From far behind the two at the iron door, along the whole roof: they are at
 *  the lower edge, and between them the elevator is small and lit. */
const OVER_THEIR_HEADS = along(-8, 5.4, {
  ...{ y: -0.53, horizon: 640, eye: { x: 20, y: 1.87, up: 2.6 } },
});

/** Mossloth, until its doors are open: behind the glass and the sill. */
const IN_THE_CAB = { x: -8.52, y: -0.62 } as const;

export const VISITORS: readonly RoofShot[] = [
  {
    shot: 10,
    lens: OVER_THEIR_HEADS,
    state: { cabDoors: 1 },
    staged: () => ({
      who: [
        {
          ...{ id: "mossloth", facing: "down", leaves: true },
          ...{ at: { ...IN_THE_CAB, up: 0 }, layer: -1, rides: true },
          ...{ mood: "gentle", mouth: "shut" },
        },
        {
          ...{ id: "voltkit", facing: "up", box: ON_HEAD },
          ...{ at: { x: 8.24, y: 1.42, up: 0.14 }, tail: TAILS.stiff },
          ...{ arms: both(FRONT.startled), legs: hangingLegs(1, 3) },
        },
        {
          ...{ id: "pyranda", facing: "up" },
          ...{ at: { x: 7.3, y: 0.24, up: 0.14 }, tail: TAILS.stiff },
          ...{ arms: both(FRONT.startled), legs: hangingLegs(1, 4) },
        },
      ],
    }),
  },
  {
    shot: 11,
    lens: facing(7.66, 2.6, { y: Y, horizon: 560 }),
    staged: ({ bellOnWall }) => ({
      who: [
        {
          ...{ id: "voltkit", facing: "left" },
          ...{ at: { x: 8.24, y: Y - 0.4, up: 0 }, tail: TAILS.rests },
          ...{ mood: "surprised", mouth: "small", plain: true, box: ON_HEAD },
          arms: both(SIDE.farHangs, SIDE.hangs),
        },
        {
          ...{ id: "pyranda", facing: "down" },
          ...{ at: { x: 7.3, y: Y, up: 0 }, tail: TAILS.stiff },
          ...{ mood: "hurt", says: "half", arms: both(FRONT.startled) },
          act: (s) => tilts(s, -5),
        },
      ],
      things: [bellOnWall()],
    }),
  },
  {
    shot: 12,
    lens: along(-7.3, 1.9, {
      ...{ y: -0.5, horizon: 520, eye: BEFORE_THE_ELEVATOR },
    }),
    state: { cabDoors: 1 },
    staged: () => ({
      who: [
        {
          ...{ id: "mossloth", facing: "down", leaves: true },
          ...{ at: { x: -7.3, y: -0.5, up: 0 } },
          ...{ mood: "gentle", says: "wide" },
        },
      ],
    }),
  },
  {
    shot: 13,
    lens: facing(7.32, 4.2, { y: Y, horizon: 660 }),
    state: { houseDoor: 1 },
    staged: ({ bellOnWall }) => ({
      who: [
        {
          ...{ id: "coilemur", facing: "down" },
          ...{
            at: { x: COILEMUR_AT, y: -1.35, up: 0.14 },
            legs: hangingLegs(1, 4),
          },
          ...{ mood: "happy", mouth: "agape", arms: both(FRONT.up) },
        },
        {
          ...{ id: "voltkit", facing: "right" },
          ...{
            at: { x: BEFORE_COILEMUR.voltkit, y: Y, up: 0 },
            tail: TAILS.pleased,
          },
          ...{ mood: "happy", mouth: "open", box: ON_HEAD },
          arms: both(SIDE.farReaches, SIDE.reaches),
        },
        {
          ...{ id: "pyranda", facing: "right" },
          ...{
            at: { x: BEFORE_COILEMUR.pyranda, y: Y + 0.1, up: 0 },
            tail: TAILS.low,
          },
          ...{ mood: "worried", mouth: "small" },
          arms: both(SIDE.farHangs, SIDE.hangs),
          act: (s) => bows(s, 4),
        },
        {
          ...{ id: "mossloth", facing: "right", leaves: true },
          ...{ at: { x: BEFORE_COILEMUR.mossloth, y: Y - 0.3, up: 0 } },
          ...{ mood: "gentle", mouth: "shut" },
        },
      ],
      things: [bellOnWall()],
    }),
  },
];
