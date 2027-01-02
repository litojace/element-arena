/** Shots 14 to 17: Coilemur is far too glad, and what is of metal
 *  comes to it by itself. */
import { both, FRONT } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { tilts } from "../../ep2/cast/leaning";
import { caughtOn, CURIOUS, withLongTail } from "../props/long-tail";
import { facing } from "../roof/views";
import { BEFORE_COILEMUR, COILEMUR_AT } from "./before-coilemur";
import { FROM_THE_SHELF } from "./from-the-shelf";
import type { RoofShot } from "./shot";

const Y = -1.35;
const HOUSE_OPEN = { houseDoor: 1 } as const;
const ALONE = { x: COILEMUR_AT, y: Y, up: 0 } as const;

export const TOO_FRIENDLY: readonly RoofShot[] = [
  {
    shot: 14,
    lens: facing(COILEMUR_AT - 0.12, 1.75, { y: Y, horizon: 430 }),
    state: HOUSE_OPEN,
    staged: ({ bellOnWall }) => ({
      who: [
        {
          ...{ id: "coilemur", facing: "down", at: ALONE },
          ...{ says: "half", arms: both(FRONT.up) },
          ...withLongTail(CURIOUS),
        },
      ],
      // (Until it comes off the wall, in 18.)
      things: [bellOnWall()],
    }),
  },
  FROM_THE_SHELF,
  {
    shot: 16,
    lens: facing(6.62, 3.2, { y: Y, horizon: 600 }),
    state: HOUSE_OPEN,
    staged: ({ bellOnWall }) => ({
      who: [
        {
          ...{ id: "pyranda", facing: "down" },
          ...{
            at: { x: BEFORE_COILEMUR.pyranda, y: Y + 0.2, up: 0 },
            tail: TAILS.low,
          },
          ...{ mood: "worried", gaze: "right", says: "wide" },
          ...{ arms: both(FRONT.belly), turned: { ears: 0.4 } },
        },
        {
          ...{ id: "voltkit", facing: "down" },
          ...{
            at: { x: BEFORE_COILEMUR.voltkit, y: Y, up: 0 },
            tail: TAILS.pleased,
          },
          ...{ mood: "happy", mouth: "shut", box: { onHead: true } },
          arms: both(FRONT.balances),
        },
        {
          ...{ id: "mossloth", facing: "right", leaves: true },
          ...{ at: { x: BEFORE_COILEMUR.mossloth, y: Y - 0.1, up: 0 } },
          ...{ mood: "gentle", mouth: "shut" },
        },
      ],
      // (Until it comes off the wall, in 18.)
      things: [bellOnWall()],
    }),
  },
  {
    shot: 17,
    // Halfway through its slow way in, 1.8 to 1.3.
    lens: facing(COILEMUR_AT - 0.2, 1.85, { y: Y, horizon: 450 }),
    state: HOUSE_OPEN,
    staged: ({ bellOnWall, metal }) => ({
      who: [
        {
          ...{ id: "coilemur", facing: "down", at: ALONE },
          ...{ says: "round", arms: both(FRONT.belly) },
          ...withLongTail(CURIOUS, caughtOn(metal)),
          act: (s) => tilts(s, 9),
        },
      ],
      // (Until it comes off the wall, in 18.)
      things: [bellOnWall()],
    }),
  },
];
