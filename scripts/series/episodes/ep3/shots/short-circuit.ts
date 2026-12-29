/** Shots 30 to 36: hot coals, a live rail, one bolt, and the city goes dark. */
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { hangingLegs } from "../../../engine/legs";
import { TAILS } from "../../../engine/tail-poses";
import { leansBack, tilts } from "../../ep2/cast/leaning";
import { PLANTED } from "../../ep2/cast/strides";
import type { Actor } from "../cast/roof-actors";
import { mugInMitt } from "../props/cocoa";
import { coilTail, stuckOn, type CoilTail } from "../props/coil-tail";
import { ghostSheet, throughSlit } from "../props/ghost-sheet";
import { coalLight, hotCoals, type Coal } from "../props/hot-coals";
import { lanceArc } from "../props/lance-arc";
import { liveWire, wireLight } from "../props/live-wire";
import { hatOn } from "../props/hat-on";
import { furBall, furSnaps } from "../props/puffball";
import type { RoofThings } from "../props/roof-things";
import { RAIL, SIGNS, SIGNS_Y, FACING_EYE } from "../roof-map";
import { BLACKOUT, NEON_NIGHT, type Night } from "../roof/night";
import { RAIL_TALL } from "../roof/things";
import { facing } from "../roof/views";
import { HOLDS, TAIL as STUCK_TAIL } from "./ghost-cocoa";
import { BOX_BY_DOOR } from "./ghost-cocoa";
import type { RoofShot } from "./shot";

const HOUSE_OPEN = { houseDoor: 1 } as const;
type Metal = RoofThings["metal"];
const withStuckThings = (metal: Metal, tail: CoilTail) => [
  coilTail(tail),
  stuckOn(tail, [
    { art: metal.umbrella, along: 0.62, off: [6, -18], turn: 24 },
    { art: metal.spoon, along: 0.44, off: [6, -10], turn: 58 },
    { art: metal.bell, along: 0.52, turn: -8 },
    { art: metal.bucket, along: 0.28, off: [-8, -26], turn: 18 },
  ]),
];
const coilemur = (metal: Metal, look: Partial<Actor>): Actor => ({
  ...{ id: "coilemur", facing: "down", without: ["tail"] },
  at: { x: 7.7, y: -0.9, up: 0 },
  behind: withStuckThings(metal, STUCK_TAIL),
  ...look,
});
/** On the tail from shot 33 on, between the two, beside Coilemur's feet. */
const boxOnTail = ({ x, y }: Actor["at"]) => ({
  ...{ x: x - 0.66, y: y + 0.15, up: 0.34, tilt: 8 },
  seen: { view: { turn: -20, above: 5 } },
});
/** Voltkit after the rail: round with fur, its eyes as round. */
const puffball = (look: Partial<Actor>): Actor => ({
  ...{ id: "voltkit", facing: "down", at: { x: 6.75, y: -0.9, up: 0 } },
  ...{ mood: "surprised", mouth: "small", layer: 3 },
  arms: both(FRONT.startled),
  behind: [furBall()],
  before: [furSnaps()],
  ...look,
});

/** Shot 30: under Coilemur's feet and before them. */
export const COALS: readonly Coal[] = [
  { x: 6.72, y: -0.32, up: 0, size: 8 },
  { x: 6.95, y: -0.1, up: 0, size: 9.5 },
  { x: 7.24, y: -0.28, up: 0, size: 8.5 },
  { x: 7.42, y: -0.02, up: 0, size: 9 },
  { x: 7.62, y: 0.2, up: 0, size: 7 },
  { x: 6.7, y: 0.18, up: 0, size: 7 },
];
export const COALS_GLOW = coalLight({ x: 7.1, y: 0, up: 0 });
/** Shot 30: the wire from Coilemur, on its hop, to the ghost. */
export const TIED = [
  { x: 6.72, y: -0.4, up: 0.42 },
  { x: 6.36, y: -0.4, up: 0.4 },
] as const;
/** Shots 31 and 32. */
const ON_RAIL = { x: -0.6, y: RAIL.y, up: RAIL_TALL } as const;
export const RAIL_LIGHT = {
  at: { x: -0.6, y: RAIL.y + 0.5, up: 0.1 },
  color: [0.1, 0.55, 1.1],
  ...{ reach: 1.3, power: 0.9 },
} as const;
const LIVE: Night = { ...NEON_NIGHT, rail: 1 };

/** Shot 34: where the cat is seen from here, in the bolt's own plane. */
const BOLT = { eye: 2.5, y: 0.5 } as const;
function catFromHere() {
  const { cat } = SIGNS,
    k = (FACING_EYE.y - BOLT.y) / (FACING_EYE.y - SIGNS_Y);
  return {
    x: BOLT.eye + (cat.x - BOLT.eye) * k,
    up: FACING_EYE.up + (cat.up + cat.tall * 0.42 - FACING_EYE.up) * k,
    y: BOLT.y,
  };
}
/** From its tail, up into the cat. */
export const BOLT_ENDS = [
  { x: 4.62, y: BOLT.y, up: 0.4 },
  catFromHere(),
] as const;
/** Shot 35, halfway: near us all is out, far away the rows still shine. */
const GOING_DARK: Night = { ...BLACKOUT, rows: [0, 0, 0.45, 1, 1] };

export const SHORT_CIRCUIT: readonly RoofShot[] = [
  {
    shot: 30,
    lens: facing(7.17, 3, { y: -0.4, horizon: 600 }),
    state: HOUSE_OPEN,
    staged: ({ metal, mug }) => {
      return {
        who: [
          coilemur(metal, {
            ...{ at: { x: 7.12, y: -0.4, up: 0.17 }, tilt: 5 },
            ...{ mood: "happy", says: "wide", arms: both(FRONT.up) },
            legs: hangingLegs(1.6, 6),
          }),
          {
            ...{ id: "voltkit", facing: "down", layer: 3 },
            at: { x: 6.08, y: -0.4, up: 0 },
            before: [ghostSheet, throughSlit(HOLDS, mugInMitt(mug, HOLDS))],
            arms: [HOLDS],
          },
          {
            ...{ id: "pyranda", facing: "left", tail: TAILS.stiff },
            ...{ at: { x: 7.92, y: -0.2, up: 0 }, layer: 4 },
            ...{ mood: "determined", mouth: "shut" },
            arms: both(SIDE.farReaches, SIDE.points),
          },
        ],
        things: [hotCoals(COALS), liveWire(...TIED, 2)],
        lights: [COALS_GLOW, wireLight(...TIED)],
        box: BOX_BY_DOOR,
      };
    },
  },
  {
    shot: 31,
    lens: facing(-0.6, 3.8, { y: RAIL.y, horizon: 640 }),
    state: { night: LIVE },
    staged: () => ({
      who: [
        {
          ...{ id: "voltkit", facing: "left", at: ON_RAIL, legs: PLANTED },
          ...{ mood: "surprised", mouth: "small" },
          ...{ box: { onHead: true, tip: 7 }, tail: TAILS.stiff },
          arms: both(SIDE.farReaches, SIDE.reaches),
          act: (s) => leansBack(s, 7),
        },
      ],
      lights: [RAIL_LIGHT],
    }),
  },
  {
    shot: 32,
    lens: facing(-0.5, 2.5, { y: RAIL.y, horizon: 440 }),
    state: { night: LIVE },
    staged: () => ({
      who: [
        puffball({
          at: { ...ON_RAIL, x: -0.95, up: 0.2 },
          legs: hangingLegs(0.6, 5),
        }),
      ],
      box: {
        ...{ x: 0.24, y: -2.2, up: 0.95, tilt: 20 },
        seen: { view: { turn: -16, tilt: -30, above: 2 } },
      },
      lights: [{ ...RAIL_LIGHT, power: 1.5, reach: 1.8 }],
    }),
  },
  {
    shot: 33,
    lens: facing(7.15, 2.5, { y: -0.9, horizon: 480 }),
    state: HOUSE_OPEN,
    staged: ({ metal, hat }) => ({
      who: [
        coilemur(metal, {
          at: { x: 7.86, y: -0.9, up: 0 },
          ...{ mood: "happy", mouth: "open", arms: both(FRONT.up) },
        }),
        puffball({
          ...{ at: { x: 6.62, y: -0.9, up: 0.16 }, mouth: "flat" },
          before: [furSnaps(), hatOn(hat, { x: 1, turn: 8 })],
          act: (s) => tilts(s, -4),
        }),
      ],
      box: boxOnTail({ x: 7.86, y: -0.9, up: 0 }),
    }),
  },
  {
    shot: 34,
    lens: facing(BOLT.eye, 6, { y: BOLT.y, horizon: 860 }),
    staged: ({ metal, hat }) => ({
      who: [
        coilemur(metal, {
          at: { x: 4.95, y: BOLT.y, up: 0 },
          ...{ mood: "surprised", mouth: "agape", arms: both(FRONT.startled) },
        }),
        puffball({
          ...{ at: { x: 3.72, y: BOLT.y, up: 0 }, mood: "determined" },
          before: [hatOn(hat, { x: 1, turn: 8 })],
          arms: [arm("armL", FRONT.hip), arm("armR", FRONT.out)],
        }),
      ],
      box: boxOnTail({ x: 4.95, y: BOLT.y, up: 0 }),
      things: [lanceArc(...BOLT_ENDS, 0.7)],
      lights: [
        {
          at: { x: 4.3, y: BOLT.y + 0.9, up: 1.2 },
          ...{ color: [0.8, 1.1, 1.4], reach: 5, power: 1.5 },
        },
        {
          at: { x: 0.6, y: BOLT.y - 0.6, up: 2.4 },
          ...{ color: [0.8, 1.1, 1.4], reach: 6, power: 1.3 },
        },
      ],
    }),
  },
  {
    shot: 35,
    lens: facing(-0.78, 6.8, { y: 0, horizon: 960 }),
    state: { night: GOING_DARK },
    staged: ({ metal, hat }) => ({
      who: [
        coilemur(metal, {
          at: { x: 0.62, y: 2.2, up: 0 },
          ...{ mood: "surprised", mouth: "small", gaze: "left" },
        }),
        puffball({
          ...{ at: { x: -0.61, y: 2.2, up: 0 }, glows: 0.35 },
          before: [hatOn(hat, { x: 1, turn: 8 })],
        }),
        {
          ...{ id: "pyranda", facing: "left", tail: TAILS.low },
          ...{ at: { x: 1.4, y: 2.15, up: 0 }, mood: "surprised" },
          ...{ mouth: "small", glows: 0.25 },
        },
      ],
      box: boxOnTail({ x: 0.62, y: 2.2, up: 0 }),
    }),
  },
  {
    shot: 36,
    lens: facing(7.02, 2.1, { y: -0.9, horizon: 420 }),
    state: { night: BLACKOUT },
    staged: ({ metal, hat }) => ({
      who: [
        coilemur(metal, {
          ...{ at: { x: 7.7, y: -1.1, up: 0 }, mood: "surprised" },
          mouth: "small",
        }),
        puffball({
          ...{ at: { x: 6.55, y: -0.9, up: 0 }, mood: "worried" },
          ...{ says: "pucker", glows: 0.5, tail: TAILS.pleased },
          before: [hatOn(hat, { x: 10, turn: 34 })],
          arms: both(FRONT.belly),
          act: (s) => tilts(s, 4),
        }),
      ],
      box: boxOnTail({ x: 7.7, y: -1.1, up: 0 }),
      lights: [
        {
          at: { x: 6.7, y: -0.2, up: 0.8 },
          ...{ color: [0.16, 0.4, 0.62], reach: 1.1, power: 0.9 },
        },
      ],
    }),
  },
];
