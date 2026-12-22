/**
 * The high steps of Candlewax Peaks (chapter 6; painted by
 * scenery/paint/high-steps.ts): the old festival ring under the Terrace
 * (panel 9), and the foot of the Terrace stair (panel 10). Before stage 5
 * the last old wax still shuts the stair, far up, and the ring has one warm
 * spot, sliding over its flags. And the foot of the whole climb
 * (scenery/paint/climb.ts), its wax shut, then running. The last of the
 * Echo Captain is a prop, `high-steps-bubble`.
 */
import type { Backdrop, ScenePiece } from "./backdrop";

const SKY = [{ picture: "high-steps-far" }] as const;
/** Where the climb's wax lies (climb.ts WAX), shut or running. */
const CLIMB_WAX = { x: 1590, y: 236, w: 1110, h: 600 } as const;
const RING_WAXED: readonly ScenePiece[] = [
  { picture: "high-steps-ring" },
  // high-steps.ts FAR_WAX.
  { picture: "high-steps-wax", box: { x: 1660, y: 100, w: 280, h: 320 } },
];

export const HIGH_STEPS_BACKDROPS = {
  "high-steps-ring": {
    layers: { far: SKY, mid: [{ picture: "high-steps-ring" }] },
    ground: "painted",
    light: "late",
  },
  "high-steps-ring-waxed": {
    layers: { far: SKY, mid: RING_WAXED },
    ground: "painted",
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
    light: "late",
  },
  "high-steps-stair": {
    layers: { far: SKY, mid: [{ picture: "high-steps-stair" }] },
    ground: "painted",
    light: "late",
  },
} satisfies Record<string, Backdrop>;
