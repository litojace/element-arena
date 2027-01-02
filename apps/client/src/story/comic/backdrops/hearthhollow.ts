/**
 * Hearthhollow, the village at the foot of Candlewax Peaks (chapter 6;
 * modeled in scripts/comic-blender; its props, steam and the storm's forks
 * painted by scenery/paint/hearthhollow-*.ts). Its square comes three ways:
 * every hearth cold; the first hearth catching (panel 8), then lit; the
 * festival, with every window and lantern alight, by night. Then its close places: the
 * soup kitchen, the woodpile by the first house, the Chestnut Grove above.
 * And its sky: up between the chimneys (panel 3), and north over the
 * plain, where a storm comes up with its two forks (panel 18).
 */
import type { Backdrop, Floor, ScenePiece } from "./backdrop";
import { loop } from "./loops";
import { DUSK_CLOUDS, NIGHT_CLOUDS } from "./peaks-clouds";

/** The first hearth's fire, on its coals, under its little arch. */
const HEARTH_FIRE = loop("log-flame", [
  { x: 1060, y: 629, tall: 42, from: 0.45, pace: 1.13 },
  { x: 1078, y: 630, tall: 56, mirrored: true },
]);

/** The near teapot's, out of the mouth of its spout (paint/teapot.ts). */
const TEAPOT_STEAM: ScenePiece = {
  ...loop("teapot-steam", [{ x: 500, y: 690, tall: 290 }]),
  anchor: "left",
};

const SKY = [{ picture: "hearthhollow-far" }, DUSK_CLOUDS] as const;
const DUSK = [{ picture: "hearthhollow-dusk" }, DUSK_CLOUDS] as const;

/** The paving, up to the houses' doorsteps. */
const SQUARE: Floor = {
  eye: 44,
  wall: 26,
  things: [
    { what: "the candles", from: 170, to: 300, foot: 13 },
    { what: "the woodpile", from: 750, to: 930, foot: 23 },
    { what: "the candles", from: 2300, to: 2360, foot: 21 },
    { what: "the candles", from: 3300, to: 3440, foot: 13 },
  ],
};

/** The boards, up to the back wall. */
const KITCHEN: Floor = {
  eye: 44,
  wall: 29,
  things: [
    { what: "the crates", from: 230, to: 600, foot: 24 },
    { what: "the hearth", from: 965, to: 1575, foot: 25 },
    { what: "the counter", from: 1590, to: 2305, foot: 21 },
    { what: "the crates", from: 2870, to: 3240, foot: 24 },
  ],
};

/** The paving, up to the first house's wall. */
const WOODPILE: Floor = {
  eye: 44,
  wall: 24,
  things: [
    { what: "the woodpile", from: 1545, to: 2450, foot: 17 },
    { what: "the chopping block", from: 2590, to: 2740, foot: 14 },
  ],
};

/** The fallen leaves, up to the far trees. */
const GROVE: Floor = {
  eye: 44,
  wall: 31,
  things: [
    { what: "a chestnut", from: 180, to: 480, foot: 20 },
    { what: "a chestnut", from: 890, to: 1130, foot: 22 },
    { what: "a chestnut", from: 2560, to: 2810, foot: 21 },
    { what: "a chestnut", from: 3220, to: 3480, foot: 22 },
  ],
};

/** The festival by night: every window and lantern alight. */
const FESTIVAL: Backdrop = {
  layers: {
    far: [{ picture: "hearthhollow-night-far" }, NIGHT_CLOUDS],
    mid: [
      { picture: "hearthhollow-night-mid" },
      { picture: "hearthhollow-lanterns" },
      { picture: "hearthhollow-lights", motion: "burn" },
      HEARTH_FIRE,
    ],
  },
  ground: "painted",
  floor: SQUARE,
  light: "dim",
};
/**
 * One bank of the storm in the north, from the right: it goes on coming while
 * the bolts strike. `far` is how far it comes, in percent of
 * the panel: the nearer bank comes faster, as the nearer of two things does.
 */
const stormBank = (
  which: "back" | "front",
  at: number,
  far: number,
): ScenePiece => ({
  picture: `hearthhollow-storm-${which}`,
  box: { x: 0, y: 20, w: 3600, h: 500 },
  at,
  over: 1600,
  slide: { from: { x: far, y: 0 }, at, ms: 5300, drifts: true },
});

/** One fork of lightning: up and down in 0.4 s, never a blink. */
const fork = (picture: string, at: number): ScenePiece => ({
  picture,
  at,
  until: at + 200,
  over: 200,
});

export const HEARTHHOLLOW_BACKDROPS = {
  hearthhollow: {
    layers: { far: SKY, mid: [{ picture: "hearthhollow-mid" }] },
    ground: "painted",
    floor: SQUARE,
    light: "late",
  },
  "hearthhollow-first-hearth": {
    layers: {
      far: SKY,
      mid: [
        { picture: "hearthhollow-mid" },
        {
          picture: "hearthhollow-hearth",
          motion: "burn",
          at: 300,
          over: 900,
        },
        { ...HEARTH_FIRE, at: 500, over: 700 },
      ],
    },
    ground: "painted",
    floor: SQUARE,
    light: "late",
  },
  "hearthhollow-hearth-lit": {
    layers: {
      far: SKY,
      mid: [
        { picture: "hearthhollow-mid" },
        { picture: "hearthhollow-hearth", motion: "burn" },
        HEARTH_FIRE,
      ],
    },
    ground: "painted",
    floor: SQUARE,
    light: "late",
  },
  "hearthhollow-festival": FESTIVAL,
  // Over the roofs, to the north: the storm comes in from the right, then
  // its two forks strike.
  "hearthhollow-storm": {
    layers: {
      far: [
        { picture: "hearthhollow-night-far" },
        stormBank("back", 300, 10),
        stormBank("front", 600, 22),
        fork("hearthhollow-fork-gold", 3600),
        fork("hearthhollow-fork-blue", 4100),
      ],
    },
    ground: "none",
    light: "dim",
  },
  "hearthhollow-chimneys": {
    layers: {
      far: [{ picture: "hearthhollow-sky-up" }, DUSK_CLOUDS],
      mid: [{ picture: "hearthhollow-sky-roofs" }],
    },
    ground: "painted",
    light: "late",
  },
  "hearthhollow-kitchen": {
    layers: {
      mid: [{ picture: "hearthhollow-kitchen" }],
      near: [
        // (Behind it: the steam comes up out of its spout.)
        TEAPOT_STEAM,
        { picture: "hearthhollow-teapot", anchor: "left" },
      ],
    },
    ground: "painted",
    floor: KITCHEN,
  },
  "hearthhollow-woodpile": {
    layers: { far: DUSK, mid: [{ picture: "hearthhollow-woodpile" }] },
    ground: "painted",
    floor: WOODPILE,
    light: "late",
  },
  "hearthhollow-grove": {
    layers: { far: DUSK, mid: [{ picture: "hearthhollow-grove" }] },
    ground: "painted",
    floor: GROVE,
    light: "late",
  },
} satisfies Record<string, Backdrop>;
