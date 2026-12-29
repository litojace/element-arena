/** Shots 14 to 17: Coilemur is far too glad, and what is of metal
 *  comes to it by itself. */
import { both, FRONT } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { tilts } from "../../ep2/cast/leaning";
import { coilTail, CURLED, stuckOn } from "../props/coil-tail";
import type { RoofThings } from "../props/roof-things";
import { facing } from "../roof/views";
import { FROM_THE_SHELF } from "./from-the-shelf";
import type { RoofShot } from "./shot";

const Y = -1.35;
const HOUSE_OPEN = { houseDoor: 1 } as const;
const ALONE = { x: 8.75, y: Y, up: 0 } as const;

/** What clinked onto it in shot 15; the bell comes with Voltkit, in 18. */
const withFirstThree = (metal: RoofThings["metal"]) => [
  coilTail(CURLED),
  stuckOn(CURLED, [
    { art: metal.umbrella, along: 0.42, off: [10, -10], turn: 24 },
    { art: metal.spoon, along: 0.7, off: [4, -12], turn: 62 },
    { art: metal.bucket, along: 0.94, off: [2, 17], turn: 8 },
  ]),
];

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
          ...{ without: ["tail"], behind: [coilTail(CURLED)] },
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
          ...{ at: { x: 6.8, y: Y + 0.2, up: 0 }, tail: TAILS.low },
          ...{ mood: "worried", gaze: "right", says: "wide" },
          ...{ arms: both(FRONT.belly), turned: { ears: 0.4 } },
        },
        {
          ...{ id: "voltkit", facing: "down" },
          ...{ at: { x: 7.8, y: Y, up: 0 }, tail: TAILS.pleased },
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
    staged: ({ metal }) => ({
      who: [
        {
          ...{ id: "coilemur", facing: "down", at: ALONE },
          ...{ says: "round", arms: both(FRONT.belly) },
          ...{ without: ["tail"], behind: withFirstThree(metal) },
          act: (s) => tilts(s, 9),
        },
      ],
    }),
  },
];
