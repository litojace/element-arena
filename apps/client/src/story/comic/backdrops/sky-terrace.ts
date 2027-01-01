/**
 * The Sky Terrace (chapter 6; modeled in scripts/comic-blender):
 * at dusk with its three braziers cold (panels 11 and 12), by night with
 * all three burning (13 and 14), and its edge, the village far below (15
 * and 16). The pier close by the eye is a prop, `sky-terrace-pier`.
 */
import type { Backdrop, Floor } from "./backdrop";
import { loop } from "./loops";
import { DUSK_CLOUDS, NIGHT_CLOUDS } from "./peaks-clouds";

const NIGHT = [{ picture: "sky-terrace-night-far" }, NIGHT_CLOUDS] as const;

/** The Terrace's flags, up to its low wall. */
const TERRACE: Floor = {
  eye: 44,
  wall: 28,
  things: [
    { what: "the candles", from: 650, to: 735, foot: 25 },
    { what: "the left brazier", from: 1145, to: 1245, foot: 14.5 },
    { what: "the far brazier", from: 1765, to: 1840, foot: 22.5 },
    { what: "the right brazier", from: 2360, to: 2465, foot: 14.5 },
    { what: "the candles", from: 2870, to: 2965, foot: 24.5 },
  ],
};

/** Its three great fires, each in its bowl, no two in step. */
const BRAZIERS = loop("fire-loop", [
  { x: 1188, y: 592, tall: 370 },
  { x: 1800, y: 566, tall: 262, from: 0.38, pace: 1.14 },
  { x: 2411, y: 592, tall: 370, mirrored: true, from: 0.69, pace: 0.91 },
]);

/** The flags before the low wall, seen close. */
const EDGE: Floor = {
  eye: 44,
  wall: 16,
  things: [{ what: "the candles", from: 830, to: 930, foot: 12.5 }],
};

export const SKY_TERRACE_BACKDROPS = {
  "sky-terrace": {
    layers: {
      far: [{ picture: "sky-terrace-far" }, DUSK_CLOUDS],
      mid: [{ picture: "sky-terrace-mid" }],
    },
    ground: "painted",
    floor: TERRACE,
    light: "late",
  },
  "sky-terrace-alight": {
    layers: {
      far: NIGHT,
      mid: [
        { picture: "sky-terrace-night" },
        { picture: "sky-terrace-glow", motion: "burn" },
        // (Before their own light: nothing there is brighter.)
        BRAZIERS,
      ],
    },
    ground: "painted",
    floor: TERRACE,
    light: "dim",
  },
  "sky-terrace-edge": {
    layers: { far: NIGHT, mid: [{ picture: "sky-terrace-edge" }] },
    ground: "painted",
    floor: EDGE,
    light: "dim",
  },
} satisfies Record<string, Backdrop>;
