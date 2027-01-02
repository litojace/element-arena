/** Shots 18 to 24 and 27: stuck to the tail with a bucket, an umbrella, a spoon
 *  and the bell, Voltkit kicks its feet and holds on to the box. */
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { FRAME } from "../../../engine/camera";
import { hangingLegs } from "../../../engine/legs";
import { TAILS } from "../../../engine/tail-poses";
import type { Actor } from "../cast/roof-actors";
import type { HungBox } from "../cast/the-box";
import { bows, tilts } from "../../ep2/cast/leaning";
import { coilTail, stuckOn, type CoilTail } from "../props/coil-tail";
import type { RoofThings } from "../props/roof-things";
import { CALLS, heldOn, HOLDS } from "../props/pulling-tail";
import { towelOnHead } from "../props/towel";
import { slippedGoggles } from "../props/slipped-goggles";
import { FACING_EYE } from "../roof-map";
import { facing } from "../roof/views";
import { BEFORE_COILEMUR, COILEMUR_AT, STUCK_AT } from "./before-coilemur";
import { HUGGED, TRAILING, UNDER_THE_WORDS } from "./flies-backward";
import type { RoofShot } from "./shot";

export const Y = -0.9;
type Look = Partial<Actor>;

export const coilemurPulls = (
  metal: RoofThings["metal"],
  look: Look = {},
  tail: CoilTail = HOLDS,
): Actor => ({
  ...{ id: "coilemur", facing: "down", without: ["tail"] },
  ...{ at: { x: COILEMUR_AT, y: Y, up: 0 }, gaze: "left", mouth: "shut" },
  arms: both(FRONT.hangs),
  // (The tail is before what hangs on it: as it is since shot 15.)
  behind: [stuckOn(tail, heldOn(metal)), coilTail(tail)],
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
  // (Nothing under it: down past its feet, clear of Coilemur beside it.)
  tail: { bends: [-30, -52, -70, -78, -60], edge: 0 },
  arms: [
    { ...arm("armL", { upper: 74, fore: 102 }), layer: "over" },
    { ...arm("armR", { upper: 96, fore: 160 }), layer: "over" },
  ],
  box: hungBox(),
  act: (s) => tilts(s, 5),
  ...look,
});

const HOUSE_OPEN = { houseDoor: 1 } as const;
/** `wide` units across, their feet so far down the picture. */
export const standsAt = (x: number, wide: number, feet: number) =>
  facing(x, wide, {
    ...{ y: Y, horizon: feet - (FRAME.width * FACING_EYE.up) / wide },
  });
export const HANGS_ON_TAIL: readonly RoofShot[] = [
  {
    shot: 18,
    lens: standsAt(7.63, 3.45, 1160),
    state: HOUSE_OPEN,
    staged: ({ metal }) => ({
      who: [
        coilemurPulls(
          metal,
          {
            ...{ mood: "happy", gaze: undefined, mouth: "open" },
            arms: both(FRONT.shows),
          },
          CALLS,
        ),
        {
          // By its back, as in the cold open; the box stays on its other side.
          ...{ id: "voltkit", facing: "left" },
          ...{ at: { x: BEFORE_COILEMUR.voltkit, y: Y, up: 0 } },
          ...{ mood: "worried", mouth: "strained", plain: true },
          ...{ legs: TRAILING, box: HUGGED, tail: TAILS.streams },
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
          arms: both(SIDE.farHangs, SIDE.hangs),
        },
      ],
    }),
  },
  {
    shot: 19,
    lens: standsAt(8, 2.3, 1180),
    state: HOUSE_OPEN,
    staged: ({ metal }) => ({
      who: [coilemurPulls(metal), voltkitStuck({ says: "round" })],
    }),
  },
  {
    shot: 20,
    lens: standsAt(8.2, 2.7, 1200),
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
    lens: standsAt(8.13, 2.45, 1200),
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
        }),
      ],
    }),
  },
  {
    shot: 22,
    lens: standsAt(7.25, 4.1, 1090),
    state: HOUSE_OPEN,
    staged: ({ metal }) => ({
      who: [
        coilemurPulls(metal, { gaze: undefined }),
        voltkitStuck({ mouth: "small", gaze: "left" }),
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
          ...{ mood: "worried", mouth: "eek" },
          arms: both(SIDE.farHangs, SIDE.hangs),
        },
      ],
    }),
  },
  {
    shot: 27,
    // The cold open's own end: before the tank, under the cat.
    lens: facing(-0.2, 3.5, UNDER_THE_WORDS),
    staged: ({ metal }) => ({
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
          before: [slippedGoggles(0.34), towelOnHead()],
          // Up, clear of Coilemur's eye.
          tail: { bends: [34, 44, 40, 20, -10] },
        }),
      ],
    }),
  },
];
