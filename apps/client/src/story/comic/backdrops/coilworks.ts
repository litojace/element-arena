/**
 * Coilworks, the Storm Twins' town (chapter 7; modeled in scripts/comic-blender/
 * coil_*): from above the tram terminus, for each state of its power,
 * and at eye level on its main street, its tram stop and its works floor.
 * Far is the split storm, middle where the cast stands, near what frames the
 * shot. Panel by panel: docs/story/chapter-7.md on claude/story-design.
 *
 * A champion is 34 tall with its feet at 14, and (44 - feet) x 1.13 tall at
 * any depth. Each `floor` says how far back they may stand; how near:
 * - stop: from 8, as the near rail is in front of it.
 * - tram roof: from 9, its eave.
 * - big screen: we are at the stage. Its lip is from 4 to 8, the works floor
 *   below that, the chairs' feet at 12, the screen's own foot at 23.
 */
import type { Backdrop, Floor, ScenePiece } from "./backdrop";
import {
  FAR_CLEAR,
  WIDE_STORM,
  softly,
  STREET_STORM,
  STREET_STORM_OUT,
} from "./split-storm";
import { SCREEN_BARS } from "../scenery/coilworks-places";
import {
  RAIN_BEHIND,
  RAIN_FAR,
  rainLands,
  rainNear,
  type RainLight,
} from "./rain";

/**
 * The town from above, with one of its powers on, under one of its skies;
 * `then` its power changes, in a fade. `rain` falls on it, behind the Twins.
 */
const wide = (
  town: string,
  far: ScenePiece[],
  then?: { town: string; at: number; over: number },
  rain: readonly ScenePiece[] = [],
): Backdrop => ({
  layers: {
    far,
    mid: [
      { picture: town },
      ...(then ? [{ picture: then.town, at: then.at, over: then.over }] : []),
      ...rain,
    ],
    near: [{ picture: "coilworks-wire" }],
  },
  ground: "painted",
  light: "moon",
});

/** The paving, up to the houses' doorsteps. */
const STREET: Floor = {
  eye: 44,
  wall: 23,
  things: [
    { what: "the railing", from: 470, to: 940, foot: 22 },
    { what: "the laundry", from: 2500, to: 3090, foot: 26 },
  ],
};

/** Its two lamps on the blue side, and the warm windows. */
const STREET_LIGHTS: RainLight[] = [
  { x: 1320, y: 460, r: 260, color: "#9fd0ff" },
  { x: 380, y: 420, r: 380, color: "#ffc04e" },
];

/** The platform, up to its far edge. */
const STOP: Floor = {
  eye: 44,
  wall: 28,
  things: [
    { what: "the shelter", from: 390, to: 990, foot: 24 },
    { what: "a lamp", from: 1165, to: 1215, foot: 24 },
    { what: "a lamp", from: 2935, to: 2985, foot: 24 },
  ],
};

const STOP_LAMPS: RainLight[] = [
  { x: 1120, y: 375, r: 320, color: "#9fd0ff" },
  { x: 2885, y: 375, r: 320, color: "#ffc04e" },
];

/** The ballast about the rail, as far off as its stones show. */
const BALLAST: Floor = { eye: 41, wall: 33 };

/** The tram's roof, up to its far edge. */
const TRAM_ROOF: Floor = {
  eye: 44,
  wall: 27,
  things: [
    { what: "a vent", from: 920, to: 1105, foot: 25 },
    { what: "a vent", from: 1380, to: 1560, foot: 25 },
    { what: "the pole", from: 2075, to: 2305, foot: 20 },
    { what: "a vent", from: 2620, to: 2810, foot: 25 },
  ],
};

/** The works floor, up to the cabinets. */
const WORKS: Floor = {
  eye: 44,
  wall: 30,
  things: [
    { what: "a cable drum", from: 230, to: 370, foot: 16 },
    { what: "the stage", from: 980, to: 2620, foot: 24 },
    { what: "a cable drum", from: 3160, to: 3300, foot: 16 },
    { what: "the crates", from: 3375, to: 3490, foot: 23 },
  ],
};

export const COILWORKS_BACKDROPS = {
  /** The west has the power, then the east: a surge crosses the storm line. */
  "coilworks-wide-swap": wide(
    "coilworks-west",
    WIDE_STORM,
    { town: "coilworks-east", at: 2000, over: 600 },
    [RAIN_BEHIND],
  ),
  /** Half of it lit, then none. */
  "coilworks-wide-out": wide(
    "coilworks-east",
    WIDE_STORM,
    { town: "coilworks-out", at: 500, over: 500 },
    [RAIN_BEHIND],
  ),
  /** After the Twins: the dark half comes up, and stays. */
  "coilworks-wide-whole": wide("coilworks-west", FAR_CLEAR, {
    town: "coilworks-whole",
    at: 800,
    over: 900,
  }),
  /** The whole town lit, from the start. */
  "coilworks-wide-lit": wide("coilworks-whole", FAR_CLEAR),
  /** The main street, the storm line, the washing across it. */
  "coilworks-street": {
    layers: {
      far: [...STREET_STORM, RAIN_FAR],
      mid: [
        { picture: "coilworks-street" },
        rainLands({
          floor: STREET,
          lights: STREET_LIGHTS,
          puddles: [
            { x: 342, y: 843, w: 250 },
            { x: 762, y: 783, w: 250 },
            { x: 1122, y: 711, w: 170 },
            { x: 2742, y: 768, w: 330 },
            { x: 3252, y: 849, w: 400 },
          ],
        }),
      ],
      near: [
        rainNear(STREET_LIGHTS),
        { picture: "coilworks-basket", anchor: "left" },
      ],
    },
    ground: "painted",
    floor: STREET,
    light: "moon",
  },
  /** The same street once the storm is over, both its sides lit. */
  "coilworks-street-clear": {
    layers: {
      far: FAR_CLEAR,
      mid: [{ picture: "coilworks-street-whole" }],
      near: [{ picture: "coilworks-basket", anchor: "left" }],
    },
    ground: "painted",
    floor: STREET,
    light: "moon",
  },
  "coilworks-street-close": {
    layers: {
      far: softly(STREET_STORM),
      mid: [{ picture: "coilworks-street-soft" }, RAIN_BEHIND],
    },
    ground: "painted",
    floor: STREET,
    light: "moon",
  },
  /** The same once the whole town is out: no window, no lamp. */
  "coilworks-street-out-close": {
    layers: {
      far: softly(STREET_STORM_OUT),
      mid: [{ picture: "coilworks-street-out-close" }, RAIN_BEHIND],
    },
    ground: "painted",
    floor: STREET,
    light: "moon",
  },
  /** Up from the street, the town out: the rooftops, the Ring, the storm. */
  "coilworks-sky": {
    layers: {
      far: [...STREET_STORM_OUT, RAIN_FAR],
      mid: [{ picture: "coilworks-rooftops" }],
      near: [rainNear()],
    },
    ground: "none",
    light: "moon",
  },
  /** The tram stop, its near rail across the foot of the frame. The platform,
   *  its lamps and its shelter stand in front of the tram. */
  "coilworks-stop": {
    layers: {
      far: [...STREET_STORM, RAIN_FAR],
      mid: [
        { picture: "coilworks-stop" },
        { picture: "coilworks-platform", front: true },
        {
          ...rainLands({
            floor: STOP,
            lights: STOP_LAMPS,
            // The shelter's roof.
            ledges: [{ y: 290, from: 330, to: 1085 }],
            puddles: [
              { x: 1317, y: 777, w: 230 },
              { x: 2538, y: 747, w: 390 },
              { x: 3267, y: 789, w: 290 },
            ],
          }),
          front: true,
        },
      ],
      near: [rainNear(STOP_LAMPS), { picture: "coilworks-rail" }],
    },
    ground: "painted",
    floor: STOP,
    light: "moon",
  },
  /** On the tram's roof, by its trolley pole; its power comes on. */
  "coilworks-tram-roof": {
    layers: {
      far: [...STREET_STORM, RAIN_FAR],
      mid: [
        { picture: "coilworks-stop" },
        { picture: "tram-roof" },
        { picture: "tram-roof-power", at: 1200, over: 160 },
        rainLands({ floor: TRAM_ROOF, across: [660, 2940] }),
      ],
      near: [rainNear()],
    },
    ground: "painted",
    floor: TRAM_ROOF,
    light: "moon",
  },
  /** One rail from close by, nobody on it. */
  "coilworks-rail-close": {
    layers: {
      far: [...softly(STREET_STORM), RAIN_FAR],
      mid: [{ picture: "rail-close" }, rainLands({ floor: BALLAST })],
      near: [rainNear()],
    },
    ground: "none",
    floor: BALLAST,
    light: "moon",
  },
  /** The works floor: the band's eight chairs, one empty. */
  "coilworks-floor": {
    layers: { mid: [{ picture: "coilworks-floor" }] },
    ground: "painted",
    floor: WORKS,
    light: "moon",
  },
  /** The same, the band stopped mid-song: its screen's bars sink into the dark. */
  "coilworks-floor-quiet": {
    layers: {
      mid: [
        { picture: "coilworks-floor" },
        {
          picture: "coilworks-floor-hush",
          box: SCREEN_BARS,
          at: 0,
          over: 400,
        },
      ],
    },
    ground: "painted",
    floor: WORKS,
    light: "moon",
  },
  /** The band's big screen: whoever is cast here is on it (between the two). */
  "coilworks-screen": {
    layers: {
      mid: [{ picture: "coilworks-screen" }],
      near: [{ picture: "coilworks-screen-front" }],
    },
    ground: "painted",
    light: "moon",
  },
} satisfies Record<string, Backdrop>;
