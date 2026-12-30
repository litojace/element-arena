/** Shots 30 to 36: hot coals, a live rail, one bolt, and the city goes dark. */
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { hangingLegs } from "../../../engine/legs";
import { TAILS } from "../../../engine/tail-poses";
import { leansBack, tilts } from "../../ep2/cast/leaning";
import { PLANTED } from "../../ep2/cast/strides";
import type { Actor } from "../cast/roof-actors";
import { mugInMitt } from "../props/cocoa";
import { coilPast, coilTail, stuckOn, type CoilTail } from "../props/coil-tail";
import { ghostSheet, throughSlit } from "../props/ghost-sheet";
import { coalLight, hotCoals } from "../props/hot-coals";
import { COALS, leftByTheDoor } from "../props/left-by-the-door";
import { lanceArc } from "../props/lance-arc";
import { liveWire, wireLight } from "../props/live-wire";
import { hatOn } from "../props/hat-on";
import { furBall, furSnaps } from "../props/puffball";
import type { RoofThings } from "../props/roof-things";
import { RAIL, SIGNS, SIGNS_Y } from "../roof-map";
import { BLACKOUT, NEON_NIGHT, type Night } from "../roof/night";
import { RAIL_TALL } from "../roof/things";
import { facing, lowBy } from "../roof/views";
import { BOX_AT_SIDE, HOLDS, TAIL as COCOA_TAIL } from "./ghost-cocoa";
import type { Lens } from "../../ep2/kitchen/lens";
import type { Lit } from "../../ep2/kitchen/surfaces";
import { wireOn } from "./runs-for-it";
import type { RoofShot } from "./shot";

/** Where the two are from shot 33 until the lights are out. */
const BY_THE_DOOR = {
  voltkit: { x: 6.62, y: -0.9, up: 0 },
  coilemur: { x: 7.86, y: -0.9, up: 0 },
} as const;
const HOUSE_OPEN = { houseDoor: 1 } as const;
type Metal = RoofThings["metal"];
/** From shot 33 on it has the box too: out from behind Coilemur, under the
 *  box's lower edge and up round its far corner, clear of the 8 and the tag. Neither moves, so they always touch. */
const HOLDS_BOX: CoilTail = {
  // (Not on its joint: that turns with every breath, and the box would come off.)
  root: { x: 0, up: 7.2 },
  spine: [
    [0, 0, 8],
    [-34, 6, 9],
    [-64, -10, 9.6],
    [-90, -31, 10],
    [-124, -40, 10],
    [-158, -47, 10],
    [-184, -57, 10],
    [-193, -76, 9.6],
    [-182, -91, 9],
  ],
  turns: 16,
};
/** Past Coilemur's arm at rest, from its tail's root. */
const FLANK = 46;
/** The box is before both, and the tail before the box. */
const LAYERS = { box: 4, tail: 5 } as const;
const coilemur = (look: Partial<Actor>): Actor => ({
  ...{ id: "coilemur", facing: "down", without: ["tail"] },
  at: { x: 7.7, y: -0.9, up: 0 },
  ...look,
});
/** Shot 30, as in 29: the metal on a tail without the box. */
const withMetal = (metal: Metal): Partial<Actor> => ({
  behind: [
    coilTail(COCOA_TAIL),
    stuckOn(COCOA_TAIL, [
      { art: metal.umbrella, along: 0.62, off: [6, -18], turn: 24 },
      { art: metal.spoon, along: 0.44, off: [6, -10], turn: 58 },
      { art: metal.bell, along: 0.52, turn: -8 },
      { art: metal.bucket, along: 0.28, off: [-8, -26], turn: 18 },
    ]),
  ],
});
/** From shot 33 on: the metal hangs under the tail, the box lies in it. */
const withBox = (metal: Metal): Partial<Actor> => ({
  behind: [
    coilTail(HOLDS_BOX),
    stuckOn(HOLDS_BOX, [
      { art: metal.umbrella, along: 0.68, off: [0, 30], turn: 62 },
      { art: metal.spoon, along: 0.6, off: [0, 16], turn: 38 },
      { art: metal.bell, along: 0.5, off: [0, 18], turn: -8 },
      { art: metal.bucket, along: 0.3, off: [-4, 4], turn: 14 },
    ]),
  ],
  nearer: { layer: LAYERS.tail, draws: [coilPast(HOLDS_BOX, FLANK)] },
});
/** On the tail from shot 33 on, between the two, beside Coilemur's feet. */
const boxOnTail = ({ x, y }: Actor["at"]) => ({
  ...{ x: x - 0.66, y, up: 0.34, tilt: 8, layer: LAYERS.box },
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

export const COALS_GLOW = coalLight({ x: 7.28, y: 0, up: 0 });
/** Shot 30: where Pyranda's run ends. */
export const PYRANDA_STOPS = 8.12;
/** Shot 30: the wire from Coilemur, on its hop, to the ghost. */
export const TIED = [
  { x: 6.9, y: -0.4, up: 0.42 },
  { x: 6.63, y: -0.4, up: 0.4 },
] as const;
/** Shots 31 and 32. */
const ON_RAIL = { x: -0.6, y: RAIL.y, up: RAIL_TALL } as const;
export const RAIL_LIGHT = {
  at: { x: -0.6, y: RAIL.y + 0.5, up: 0.1 },
  color: [0.1, 0.55, 1.1],
  ...{ reach: 1.3, power: 0.9 },
} as const;
/** Coilemur's wire still holds it by the back, from beyond the right edge. */
export function withWire(at: Actor["at"], lights: readonly Lit[]) {
  const wire = wireOn({ at }, 2.6, -0.05);
  return { things: wire.things, lights: [...lights, ...wire.lights] };
}
const LIVE: Night = { ...NEON_NIGHT, rail: 1 };

/** Shot 34: from the right, so that the two at the door and the cat over the
 *  city are in one picture. */
const BOLT_EYE = { x: 10, y: 5.1, up: 1.75 } as const,
  BOLT_WIDE = 6.4,
  /** Of the roof at the two's depth, in the picture's middle. */
  BOLT_MIDDLE = 5.5;
const acrossTheRoof = (): Lens => {
  const { y } = BY_THE_DOOR.voltkit,
    lens = lowBy(BOLT_EYE, BOLT_WIDE, y, 860),
    scale = lens.focal / (BOLT_EYE.y - y);
  return {
    ...lens,
    middle: {
      ...lens.middle,
      x: lens.middle.x + (BOLT_EYE.x - BOLT_MIDDLE) * scale,
    },
  };
};
/** Where the cat is seen from there, in the bolt's own plane. */
function catFromThere(y: number) {
  const { cat } = SIGNS,
    k = (BOLT_EYE.y - y) / (BOLT_EYE.y - SIGNS_Y);
  return {
    x: BOLT_EYE.x + (cat.x - BOLT_EYE.x) * k,
    up: BOLT_EYE.up + (cat.up + cat.tall * 0.42 - BOLT_EYE.up) * k,
    y,
  };
}
/** From its tail, up into the cat. */
export const BOLT_ENDS = [
  { x: 7.53, y: -0.9, up: 0.4 },
  catFromThere(-0.9),
] as const;
/** On the wet floor at the right edge: Voltkit's blue, and the warm shimmer of
 *  Pyranda's flame. */
export const SHINES_FROM_THE_DOOR: readonly Lit[] = [
  {
    at: { x: 2.35, y: 1.6, up: 0.35 },
    ...{ color: [0.16, 0.5, 0.85], reach: 1.5, power: 2 },
  },
  {
    at: { x: 2.5, y: 0.5, up: 0.35 },
    ...{ color: [1.1, 0.46, 0.14], reach: 1.3, power: 2 },
  },
];
/** Shot 35, halfway: near us all is out, far away the rows still shine. */
const GOING_DARK: Night = { ...BLACKOUT, rows: [0, 0, 0.45, 1, 1] };

export const SHORT_CIRCUIT: readonly RoofShot[] = [
  {
    shot: 30,
    lens: facing(6.98, 3.5, { y: -0.4, horizon: 640 }),
    state: HOUSE_OPEN,
    staged: ({ metal, mug }) => {
      return {
        who: [
          coilemur({
            ...withMetal(metal),
            ...{ at: { x: 7.3, y: -0.4, up: 0.17 }, tilt: 5 },
            ...{ mood: "happy", says: "wide", arms: both(FRONT.up) },
            legs: hangingLegs(1.6, 6),
          }),
          {
            ...{ id: "voltkit", facing: "down", layer: 3 },
            at: { x: 6.35, y: -0.4, up: 0 },
            before: [ghostSheet, throughSlit(HOLDS, mugInMitt(mug, HOLDS))],
            arms: [HOLDS],
          },
          {
            ...{ id: "pyranda", facing: "left", tail: TAILS.stiff },
            ...{ at: { x: PYRANDA_STOPS, y: -0.2, up: 0 }, layer: 4 },
            ...{ mood: "determined", mouth: "shut" },
            arms: both(SIDE.farReaches, SIDE.points),
          },
        ],
        things: [hotCoals(COALS), liveWire(...TIED, 2)],
        lights: [COALS_GLOW, wireLight(...TIED)],
        box: BOX_AT_SIDE,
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
      ...withWire(ON_RAIL, [RAIL_LIGHT]),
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
          ...{ legs: hangingLegs(0.6, 5), mood: "worried", mouth: "eek" },
        }),
      ],
      box: {
        ...{ x: 0.24, y: -2.2, up: 0.95, tilt: 20 },
        seen: { view: { turn: -16, tilt: -30, above: 2 } },
      },
      ...withWire({ ...ON_RAIL, x: -0.95, up: 0.2 }, [
        { ...RAIL_LIGHT, power: 1.5, reach: 1.8 },
      ]),
    }),
  },
  {
    shot: 33,
    lens: facing(7.15, 2.5, { y: -0.9, horizon: 480 }),
    state: HOUSE_OPEN,
    staged: ({ metal, hat, mug }) => ({
      things: leftByTheDoor(mug),
      who: [
        coilemur({
          ...withBox(metal),
          at: BY_THE_DOOR.coilemur,
          ...{ mood: "happy", mouth: "open", arms: both(FRONT.up) },
        }),
        puffball({
          ...{ at: { ...BY_THE_DOOR.voltkit, up: 0.16 }, mouth: "flat" },
          before: [furSnaps(), hatOn(hat, { x: 1, turn: 8 })],
          act: (s) => tilts(s, -4),
        }),
      ],
      box: boxOnTail(BY_THE_DOOR.coilemur),
    }),
  },
  {
    shot: 34,
    lens: acrossTheRoof(),
    state: HOUSE_OPEN,
    staged: ({ metal, hat, mug }) => ({
      who: [
        coilemur({
          ...{ ...withBox(metal), at: BY_THE_DOOR.coilemur },
          ...{ mood: "surprised", mouth: "agape", arms: both(FRONT.startled) },
        }),
        puffball({
          ...{ at: BY_THE_DOOR.voltkit, mood: "determined" },
          before: [hatOn(hat, { x: 1, turn: 8 })],
          arms: [arm("armL", FRONT.hip), arm("armR", FRONT.out)],
        }),
      ],
      box: boxOnTail(BY_THE_DOOR.coilemur),
      things: [...leftByTheDoor(mug), lanceArc(...BOLT_ENDS, 0.7)],
      lights: [
        {
          // On the floor before them, where the arc is near and thick.
          at: { x: 6.9, y: 0.1, up: 0.2 },
          ...{ color: [0.7, 1.05, 1.4], reach: 2.2, power: 1.3 },
        },
        {
          at: { x: 7.2, y: 0, up: 1.2 },
          ...{ color: [0.8, 1.1, 1.4], reach: 5, power: 1.5 },
        },
        {
          at: { x: 3.5, y: -1.4, up: 2.4 },
          ...{ color: [0.8, 1.1, 1.4], reach: 6, power: 1.3 },
        },
      ],
    }),
  },
  {
    // Nobody is in it: of the two at the door only what shines from there.
    shot: 35,
    lens: facing(-0.78, 6.8, { y: 0, horizon: 960 }),
    state: { night: GOING_DARK },
    staged: () => ({ who: [], lights: SHINES_FROM_THE_DOOR }),
  },
  {
    shot: 36,
    lens: facing(7.15, 2.5, { y: -0.9, horizon: 480 }),
    state: { ...HOUSE_OPEN, night: BLACKOUT },
    staged: ({ metal, hat, mug }) => ({
      who: [
        coilemur({
          ...withBox(metal),
          ...{ at: BY_THE_DOOR.coilemur, mood: "surprised" },
          mouth: "small",
        }),
        puffball({
          ...{ at: BY_THE_DOOR.voltkit, mood: "worried" },
          ...{ says: "pucker", glows: 0.5, tail: TAILS.pleased },
          before: [hatOn(hat, { x: 10, turn: 34 })],
          arms: both(FRONT.belly),
          act: (s) => tilts(s, 4),
        }),
      ],
      box: boxOnTail(BY_THE_DOOR.coilemur),
      things: leftByTheDoor(mug),
      lights: [
        {
          at: { x: 6.9, y: -0.2, up: 0.8 },
          ...{ color: [0.16, 0.4, 0.62], reach: 1.1, power: 0.9 },
        },
      ],
    }),
  },
];
