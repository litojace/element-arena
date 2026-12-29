/** Shots 14 to 17 and 23: Coilemur is far too glad, and what is of metal
 *  comes to it by itself. */
import { arm, both, FRONT } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { tilts } from "../../ep2/cast/leaning";
import { facing } from "../roof/views";
import { FROM_THE_SHELF } from "./from-the-shelf";
import type { RoofShot } from "./shot";

const Y = -1.35;
const HOUSE_OPEN = { houseDoor: 1 } as const;
const ALONE = { x: 8.75, y: Y, up: 0 } as const;

export const TOO_FRIENDLY: readonly RoofShot[] = [
  {
    shot: 14,
    lens: facing(8.75, 1.6, { y: Y, horizon: 380 }),
    state: HOUSE_OPEN,
    staged: () => ({
      who: [
        {
          ...{ id: "coilemur", facing: "down", at: ALONE },
          ...{ says: "half", arms: both(FRONT.up) },
        },
      ],
    }),
  },
  FROM_THE_SHELF,
  {
    shot: 16,
    lens: facing(7.5, 2.5, { y: Y, horizon: 530 }),
    state: HOUSE_OPEN,
    staged: () => ({
      who: [
        {
          ...{ id: "pyranda", facing: "down" },
          ...{ at: { x: 7.8, y: Y + 0.2, up: 0 }, tail: TAILS.low },
          ...{ mood: "worried", gaze: "right", says: "wide" },
          ...{ arms: both(FRONT.belly), turned: { ears: 0.4 } },
        },
        {
          ...{ id: "voltkit", facing: "down" },
          ...{ at: { x: 6.8, y: Y, up: 0 }, tail: TAILS.pleased },
          ...{ mood: "happy", mouth: "shut", box: { onHead: true } },
          arms: both(FRONT.balances),
        },
      ],
    }),
  },
  {
    shot: 17,
    // Halfway through its slow way in, 1.8 to 1.3.
    lens: facing(8.75, 1.55, { y: Y, horizon: 370 }),
    state: HOUSE_OPEN,
    staged: () => ({
      who: [
        {
          ...{ id: "coilemur", facing: "down", at: ALONE },
          ...{ says: "round", arms: both(FRONT.belly) },
          act: (s) => tilts(s, 9),
        },
      ],
    }),
  },
  {
    shot: 23,
    lens: facing(8.75, 1.45, { y: Y, horizon: 320 }),
    state: HOUSE_OPEN,
    staged: () => ({
      who: [
        {
          ...{ id: "coilemur", facing: "down", at: ALONE },
          ...{ says: "half" },
          arms: [arm("armL", FRONT.startled), arm("armR", FRONT.startled)],
          act: (s) => s.squash(0.98, 1.03),
        },
      ],
    }),
  },
];
