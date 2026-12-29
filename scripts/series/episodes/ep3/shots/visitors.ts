/** Shots 10 to 13: Mossloth comes up dry, and Coilemur has visitors. */
import { both, FRONT, SIDE } from "../../../engine/arm-poses";
import { hangingLegs } from "../../../engine/legs";
import { TAILS } from "../../../engine/tail-poses";
import { bows, tilts } from "../../ep2/cast/leaning";
import { along, BEFORE_THE_ELEVATOR, facing } from "../roof/views";
import type { RoofShot } from "./shot";

const Y = -1;
const ON_HEAD = { onHead: true } as const;

export const VISITORS: readonly RoofShot[] = [
  {
    shot: 10,
    lens: along(-7.6, 3.6, {
      ...{ y: -0.6, horizon: 640, eye: BEFORE_THE_ELEVATOR },
    }),
    state: { cabDoors: 1 },
    staged: () => ({
      who: [
        {
          ...{ id: "mossloth", facing: "down", leaves: true },
          ...{ at: { x: -8.1, y: -0.53, up: 0 }, layer: -1 },
          ...{ mood: "gentle", mouth: "shut" },
        },
        {
          ...{ id: "voltkit", facing: "up", box: ON_HEAD },
          ...{ at: { x: -6.7, y: 0.45, up: 0.14 }, tail: TAILS.stiff },
          ...{ arms: both(FRONT.startled), legs: hangingLegs(1, 3) },
        },
        {
          ...{ id: "pyranda", facing: "up" },
          ...{ at: { x: -6.7, y: -1.5, up: 0.14 }, tail: TAILS.stiff },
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
    lens: facing(7.84, 3.5, { y: Y, horizon: 620 }),
    state: { houseDoor: 1 },
    staged: ({ bellOnWall }) => ({
      who: [
        {
          ...{ id: "coilemur", facing: "down" },
          ...{ at: { x: 8.92, y: -1.45, up: 0.14 }, legs: hangingLegs(1, 4) },
          ...{ mood: "happy", mouth: "agape", arms: both(FRONT.up) },
        },
        {
          ...{ id: "voltkit", facing: "right" },
          ...{ at: { x: 8.12, y: Y, up: 0 }, tail: TAILS.pleased },
          ...{ mood: "happy", mouth: "open", box: ON_HEAD },
          arms: both(SIDE.farReaches, SIDE.reaches),
        },
        {
          ...{ id: "pyranda", facing: "right" },
          ...{ at: { x: 7.46, y: Y + 0.1, up: 0 }, tail: TAILS.low },
          ...{ mood: "worried", mouth: "small" },
          arms: both(SIDE.farHangs, SIDE.hangs),
          act: (s) => bows(s, 4),
        },
        {
          ...{ id: "mossloth", facing: "right", leaves: true },
          ...{ at: { x: 6.64, y: Y - 0.3, up: 0 } },
          ...{ mood: "gentle", mouth: "shut" },
        },
      ],
      things: [bellOnWall()],
    }),
  },
];
