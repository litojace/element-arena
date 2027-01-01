/**
 * The high steps of Candlewax Peaks (chapter 6; modeled in
 * scripts/comic-blender, the warm spot and the bubble painted by
 * scenery/paint/high-steps.ts): the old festival ring under the Terrace
 * (panel 9), and the foot of the Terrace stair (panel 10). Before stage 5
 * the last old wax still shuts the stair, far up, and the ring has one warm
 * spot, sliding over its flags. And the foot of the whole climb, its wax shut, then running. The last of the
 * Echo Captain is a prop, `high-steps-bubble`.
 */
import type { Backdrop, Floor, ScenePiece } from "./backdrop";
import { HIGH_LEFT } from "./ground-lights";
import { DUSK_CLOUDS } from "./peaks-clouds";

const SKY = [{ picture: "high-steps-far" }, DUSK_CLOUDS] as const;
/** Where the climb's wax lies (high_steps/views.py), shut or running. */
const CLIMB_WAX = { x: 1590, y: 236, w: 1110, h: 600 } as const;
const RING_WAXED: readonly ScenePiece[] = [
  { picture: "high-steps-ring" },
  // high-steps.ts FAR_WAX.
  { picture: "high-steps-wax", box: { x: 1660, y: 100, w: 280, h: 320 } },
];

/** The old ring, seen from higher up, to the first bench. */
const RING: Floor = {
  eye: 72,
  wall: 43,
  things: [
    { what: "the candles", from: 165, to: 335, foot: 20 },
    { what: "a post", from: 470, to: 500, foot: 19 },
    { what: "the candles", from: 850, to: 950, foot: 36 },
    { what: "a post", from: 1150, to: 1200, foot: 33 },
    { what: "a post", from: 2400, to: 2450, foot: 33 },
    { what: "the candles", from: 2670, to: 2760, foot: 36 },
    { what: "a post", from: 3100, to: 3130, foot: 19 },
    { what: "the candles", from: 3235, to: 3430, foot: 18 },
  ],
};

/** The foot of the climb, up to its cliff. */
const CLIMB: Floor = {
  eye: 44,
  wall: 25,
  things: [
    { what: "the candles", from: 315, to: 530, foot: 13 },
    { what: "the candles", from: 1095, to: 1270, foot: 18 },
    { what: "the climb's steps", from: 1765, to: 2510, foot: 21 },
    { what: "the candles", from: 2810, to: 3000, foot: 17 },
    { what: "the crystals", from: 3170, to: 3290, foot: 15 },
  ],
};

/** The foot of the Terrace stair: who is up on it says so (`on`). */
const STAIR: Floor = {
  eye: 44,
  wall: 26,
  things: [
    { what: "the candles", from: 565, to: 715, foot: 14 },
    { what: "a brazier's pier", from: 750, to: 950, foot: 5 },
    { what: "the stair", from: 965, to: 2635, foot: 7 },
    { what: "a brazier's pier", from: 2650, to: 2850, foot: 5 },
    { what: "the candles", from: 2950, to: 3080, foot: 13 },
  ],
};

export const HIGH_STEPS_BACKDROPS = {
  "high-steps-ring": {
    layers: { far: SKY, mid: [{ picture: "high-steps-ring" }] },
    ground: "painted",
    floor: RING,
    shadows: HIGH_LEFT,
    light: "late",
  },
  "high-steps-ring-waxed": {
    layers: { far: SKY, mid: RING_WAXED },
    ground: "painted",
    floor: RING,
    shadows: HIGH_LEFT,
    light: "late",
  },
  "high-steps-ring-warm": {
    layers: {
      far: SKY,
      mid: [
        ...RING_WAXED,
        {
          picture: "high-steps-warm",
          // high-steps.ts WARM_SPOT.
          box: { x: 1360, y: 610, w: 800, h: 190 },
          motion: "burn",
          at: 200,
          over: 900,
          slide: { from: { x: -11, y: -1 }, at: 900, ms: 2600 },
        },
      ],
    },
    ground: "painted",
    floor: RING,
    shadows: HIGH_LEFT,
    light: "late",
  },
  "climb-shut": {
    layers: {
      far: SKY,
      mid: [
        { picture: "climb-foot" },
        { picture: "climb-wax", box: CLIMB_WAX },
      ],
    },
    ground: "painted",
    floor: CLIMB,
    shadows: HIGH_LEFT,
    light: "late",
  },
  "climb-open": {
    layers: {
      far: SKY,
      mid: [
        { picture: "climb-foot" },
        { picture: "climb-wax-running", box: CLIMB_WAX, at: 500, over: 1400 },
        { picture: "climb-wax", box: CLIMB_WAX, until: 1500, over: 1400 },
      ],
    },
    ground: "painted",
    floor: CLIMB,
    shadows: HIGH_LEFT,
    light: "late",
  },
  "climb-running": {
    layers: {
      far: SKY,
      mid: [
        { picture: "climb-foot" },
        { picture: "climb-wax-running", box: CLIMB_WAX },
      ],
    },
    ground: "painted",
    floor: CLIMB,
    shadows: HIGH_LEFT,
    light: "late",
  },
  "high-steps-stair": {
    layers: { far: SKY, mid: [{ picture: "high-steps-stair" }] },
    ground: "painted",
    floor: STAIR,
    shadows: HIGH_LEFT,
    light: "late",
  },
} satisfies Record<string, Backdrop>;
