/** Shots 18 to 24 and 27: stuck to the tail with a bucket, an umbrella, a spoon
 *  and the bell, Voltkit kicks its feet and holds on to the box. */
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { hangingLegs } from "../../../engine/legs";
import { TAILS } from "../../../engine/tail-poses";
import type { Actor } from "../cast/roof-actors";
import type { HungBox } from "../cast/the-box";
import { bows, tilts } from "../../ep2/cast/leaning";
import { coilTail, stuckOn, type CoilTail } from "../props/coil-tail";
import type { RoofThings } from "../props/roof-things";
import { onItsHead } from "../props/on-sheet";
import { slippedGoggles } from "../props/slipped-goggles";
import { facing } from "../roof/views";
import { BEFORE_COILEMUR, COILEMUR_AT, STUCK_AT } from "./before-coilemur";
import { HUGGED, TRAILING, UNDER_THE_WORDS } from "./flies-backward";
import type { RoofShot } from "./shot";

const Y = -0.9;
/** Out to its left, under Voltkit's back, and up again past it. */
export const TAIL: CoilTail = {
  spine: [
    [0, 0, 8],
    [-26, 8, 9.2],
    [-50, 0, 9.8],
    [-66, -25, 10],
    [-74, -56, 10],
    [-88, -85, 10],
    [-112, -100, 10],
    [-142, -102, 9.8],
    [-168, -96, 9.6],
  ],
  turns: 13,
};
/** Held up behind it as it pulls: free at its end for whoever comes flying. */
const PULLS: CoilTail = {
  spine: [
    [0, 0, 8],
    [-24, 6, 9],
    [-46, -4, 9.6],
    [-56, -26, 10],
    [-54, -50, 10],
    [-62, -72, 10],
    [-82, -78, 9.8],
    [-94, -64, 9.6],
  ],
  turns: 10,
  spark: [
    [-84, -62],
    [-66, -58],
  ],
};
type Look = Partial<Actor>;

export const coilemurPulls = (
  metal: RoofThings["metal"],
  look: Look = {},
  tail = TAIL,
): Actor => ({
  ...{ id: "coilemur", facing: "down", without: ["tail"] },
  ...{ at: { x: COILEMUR_AT, y: Y, up: 0 }, gaze: "left", mouth: "shut" },
  arms: both(FRONT.hangs),
  behind: [
    coilTail(tail),
    stuckOn(tail, [
      { art: metal.umbrella, along: 0.6, turn: -16 },
      { art: metal.spoon, along: 0.5, off: [-10, 0], turn: -74 },
      { art: metal.bell, along: 0.5, turn: 10 },
      { art: metal.bucket, along: 0.24, off: [-8, -32], turn: 50 },
    ]),
  ],
  ...look,
});
/** From its paw, its far end lower; `more`: how far it has swung, clockwise. */
export const hungBox = (more = 0): HungBox => ({
  ...{ from: "armL", tip: 3 + more, view: { turn: -9, above: 5 } },
});
export const voltkitStuck = (look: Look = {}): Actor => ({
  ...{ id: "voltkit", facing: "down", tilt: -12 },
  ...{ at: { x: STUCK_AT, y: Y, up: 0.34 }, layer: 3 },
  ...{ mood: "worried", gaze: "up-right", mouth: "agape" },
  legs: hangingLegs(1, 5),
  without: ["flame"],
  before: [slippedGoggles(0.34)],
  tail: { bends: [-24, -44, -70, -84, -70] },
  arms: [
    { ...arm("armL", { upper: 74, fore: 102 }), layer: "over" },
    { ...arm("armR", { upper: 96, fore: 160 }), layer: "over" },
  ],
  box: hungBox(),
  act: (s) => tilts(s, 5),
  ...look,
});

const HOUSE_OPEN = { houseDoor: 1 } as const;
export const HANGS_ON_TAIL: readonly RoofShot[] = [
  {
    shot: 18,
    lens: facing(7.32, 4.4, { y: Y, horizon: 670 }),
    state: HOUSE_OPEN,
    staged: ({ metal }) => ({
      who: [
        coilemurPulls(metal, {
          ...{ mood: "happy", gaze: undefined, mouth: "open" },
          arms: both(FRONT.shows),
          behind: [
            coilTail(PULLS),
            stuckOn(PULLS, [
              { art: metal.umbrella, along: 0.5, off: [8, -6], turn: 22 },
              { art: metal.spoon, along: 0.68, off: [0, -10], turn: -20 },
              { art: metal.bell, along: 0.42, off: [-8, 0], turn: 8 },
              { art: metal.bucket, along: 0.22, off: [-6, -34], turn: 26 },
            ]),
          ],
        }),
        {
          // By its back, as in the cold open; the box stays on its other side.
          ...{ id: "voltkit", facing: "left", tilt: 14, layer: -1 },
          ...{ at: { x: BEFORE_COILEMUR.voltkit, y: Y, up: 0.4 } },
          ...{ mood: "surprised", mouth: "agape", plain: true },
          ...{ legs: TRAILING, box: HUGGED },
          arms: [
            arm("armL", SIDE.farHolds),
            { ...arm("armR", SIDE.points), layer: "over" },
          ],
        },
        {
          ...{ id: "pyranda", facing: "right" },
          ...{
            at: { x: BEFORE_COILEMUR.pyranda, y: Y, up: 0 },
            tail: TAILS.stiff,
          },
          ...{ mood: "worried", mouth: "agape", layer: -1 },
          arms: both(SIDE.farReaches, SIDE.reaches),
        },
        {
          ...{ id: "mossloth", facing: "right", leaves: true },
          ...{
            at: { x: BEFORE_COILEMUR.mossloth, y: Y - 0.3, up: 0 },
            layer: -2,
          },
          ...{ mood: "gentle", mouth: "shut" },
        },
      ],
    }),
  },
  {
    shot: 19,
    lens: facing(7.71, 1.58, { y: Y, horizon: 175 }),
    state: HOUSE_OPEN,
    staged: ({ metal }) => ({
      who: [coilemurPulls(metal), voltkitStuck({ says: "round" })],
    }),
  },
  {
    shot: 20,
    lens: facing(8.2, 2.7, { y: Y, horizon: 560 }),
    state: HOUSE_OPEN,
    staged: ({ metal }) => ({
      who: [
        coilemurPulls(metal, {
          ...{ gaze: undefined, says: "round", arms: both(FRONT.up) },
          act: (s) => tilts(s, 6),
        }),
        voltkitStuck({ mouth: "flat", gaze: "right" }),
      ],
    }),
  },
  {
    shot: 21,
    lens: facing(8.2, 2.25, { y: Y, horizon: 480 }),
    state: HOUSE_OPEN,
    staged: ({ metal }) => ({
      who: [
        coilemurPulls(metal, {
          ...{ facing: "left", gaze: undefined, says: "wide" },
          arms: both(SIDE.farReaches, SIDE.points),
          act: (s) => bows(s, 6),
        }),
        voltkitStuck({
          ...{ mouth: "shut", gaze: "right" },
          // Up, clear of Coilemur's mouth.
          tail: { bends: [34, 44, 40, 20, -10] },
        }),
      ],
    }),
  },
  {
    shot: 22,
    lens: facing(7.3, 4.4, { y: Y, horizon: 670 }),
    state: HOUSE_OPEN,
    staged: ({ metal }) => ({
      who: [
        coilemurPulls(metal, { gaze: undefined }),
        voltkitStuck({ mouth: "shut", gaze: "left" }),
        {
          ...{ id: "pyranda", facing: "down" },
          ...{
            at: { x: BEFORE_COILEMUR.pyranda, y: Y + 0.7, up: 0 },
            tail: TAILS.stiff,
          },
          ...{ mood: "worried", gaze: "right", says: "wide" },
          ...{ arms: both(FRONT.up), layer: 4 },
        },
        {
          ...{ id: "mossloth", facing: "right", leaves: true },
          ...{ at: { x: BEFORE_COILEMUR.mossloth, y: Y - 0.3, up: 0 } },
          ...{ mood: "listening", mouth: "shut" },
        },
      ],
    }),
  },
  {
    shot: 23,
    // Of Voltkit only its tail, over the bucket: its face is for shot 24.
    lens: facing(9.05, 1.42, { y: Y, horizon: 320 }),
    state: HOUSE_OPEN,
    staged: ({ metal }) => ({
      who: [
        coilemurPulls(metal, {
          ...{ gaze: undefined, says: "half" },
          arms: both(FRONT.startled),
          act: (s) => s.squash(0.98, 1.03),
        }),
        voltkitStuck({
          ...{ mouth: "flat", gaze: "right" },
        }),
      ],
    }),
  },
  {
    shot: 24,
    lens: facing(7.7, 3.6, { y: Y, horizon: 610 }),
    state: HOUSE_OPEN,
    staged: ({ metal }) => ({
      who: [
        coilemurPulls(metal, { mood: "happy", gaze: undefined }),
        voltkitStuck({
          mouth: "small",
          gaze: "left",
          act: (s) => tilts(s, -6),
        }),
        {
          ...{ id: "pyranda", facing: "right" },
          ...{
            at: { x: BEFORE_COILEMUR.pyranda, y: Y, up: 0 },
            tail: TAILS.stiff,
          },
          ...{ mood: "worried", mouth: "shut" },
          arms: both(SIDE.farHangs, SIDE.hangs),
        },
      ],
    }),
  },
  {
    shot: 27,
    // The cold open's own end: before the tank, under the cat.
    lens: facing(-0.2, 3.5, UNDER_THE_WORDS),
    staged: ({ metal, towel }) => ({
      who: [
        coilemurPulls(metal, {
          ...{ facing: "left", at: { x: 0.62, y: 0.4, up: 0 } },
          ...{ gaze: undefined, says: "wide" },
          arms: [
            arm("armL", SIDE.farReaches),
            arm("armR", { upper: 88, fore: 112 }),
          ],
        }),
        voltkitStuck({
          ...{ at: { x: -0.2, y: 0.4, up: 0.32 }, mood: "normal" },
          ...{ mouth: "flat", gaze: undefined, plain: true },
          before: [
            slippedGoggles(0.34),
            onItsHead(towel, { x: 0, up: 0, turn: -4 }),
          ],
          // Up, clear of Coilemur's eye.
          tail: { bends: [34, 44, 40, 20, -10] },
        }),
      ],
    }),
  },
];
