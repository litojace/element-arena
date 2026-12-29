/** Shots 14 to 17, 22 and 23: Coilemur is far too glad, and what is of metal
 *  comes to it by itself. */
import { arm, both, FRONT } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { tilts } from "../../ep2/cast/leaning";
import { coilTail, stuckOn, type CoilTail } from "../props/coil-tail";
import { facing } from "../roof/views";
import { upright } from "../roof/placed-art";
import type { RoofShot } from "./shot";

const Y = -1.35;
const HOUSE_OPEN = { houseDoor: 1 } as const;
/** From behind, up beside it: a hook things come to. */
const HOOK: CoilTail = {
  spine: [
    [0, 0, 8],
    [-20, 8, 9],
    [-44, 4, 9.6],
    [-60, -14, 10],
    [-66, -38, 10],
    [-78, -56, 9.8],
    [-94, -52, 9.6],
  ],
  turns: 9,
};
const ALONE = { x: 8.75, y: Y, up: 0 } as const;

export const TOO_FRIENDLY: readonly RoofShot[] = [
  {
    shot: 14,
    lens: facing(8.75, 1.9, { y: Y, horizon: 480 }),
    state: HOUSE_OPEN,
    staged: () => ({
      who: [
        {
          ...{ id: "coilemur", facing: "down", at: ALONE },
          ...{ mouth: "open", arms: both(FRONT.up) },
        },
      ],
    }),
  },
  {
    shot: 15,
    lens: facing(8.6, 2.2, { y: Y, horizon: 540 }),
    state: HOUSE_OPEN,
    staged: ({ metal }) => ({
      who: [
        {
          ...{ id: "coilemur", facing: "up", without: ["tail"] },
          ...{ at: { x: 8.98, y: Y - 0.1, up: 0 }, arms: both(FRONT.hangs) },
          before: [
            coilTail(HOOK),
            stuckOn(HOOK, [
              { art: metal.bucket, along: 0.42, off: [-4, -16], turn: 24 },
              { art: metal.umbrella, along: 0.72, off: [0, -6], turn: -34 },
            ]),
          ],
        },
      ],
      things: [
        (lens) => [
          upright(lens, metal.spoon, {
            ...{ at: { x: 7.86, y: Y, up: 0.95 }, turn: 62, layer: 4 },
          }),
        ],
      ],
    }),
  },
  {
    shot: 16,
    lens: facing(7.5, 2.5, { y: Y, horizon: 530 }),
    state: HOUSE_OPEN,
    staged: () => ({
      who: [
        {
          ...{ id: "pyranda", facing: "down" },
          ...{ at: { x: 7.8, y: Y + 0.2, up: 0 }, tail: TAILS.low },
          ...{ mood: "worried", gaze: "right", mouth: "small" },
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
    lens: facing(8.75, 1.9, { y: Y, horizon: 480 }),
    state: HOUSE_OPEN,
    staged: () => ({
      who: [
        {
          ...{ id: "coilemur", facing: "down", at: ALONE },
          ...{ mouth: "small", arms: both(FRONT.belly) },
          act: (s) => tilts(s, 9),
        },
      ],
    }),
  },
  {
    shot: 22,
    lens: facing(7.2, 2.4, { y: Y, horizon: 540 }),
    staged: () => ({
      who: [
        {
          ...{ id: "pyranda", facing: "down" },
          ...{ at: { x: 7.42, y: Y + 0.3, up: 0 }, tail: TAILS.stiff },
          ...{ mood: "worried", gaze: "right", mouth: "open" },
          ...{ arms: both(FRONT.up), layer: 2 },
        },
        {
          ...{ id: "mossloth", facing: "right", leaves: true },
          ...{ at: { x: 6.58, y: Y, up: 0 } },
          ...{ mood: "listening", mouth: "shut" },
        },
      ],
    }),
  },
  {
    shot: 23,
    lens: facing(8.75, 1.7, { y: Y, horizon: 450 }),
    state: HOUSE_OPEN,
    staged: () => ({
      who: [
        {
          ...{ id: "coilemur", facing: "down", at: ALONE },
          ...{ mouth: "agape" },
          arms: [arm("armL", FRONT.startled), arm("armR", FRONT.startled)],
          act: (s) => s.squash(0.98, 1.03),
        },
      ],
    }),
  },
];
