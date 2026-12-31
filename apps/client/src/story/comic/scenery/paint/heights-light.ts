/**
 * Dozy Heights' colours and light (chapter 4): the floating town over a sea
 * of cloud, in the Cloud Deck's lavender stone and gold
 * (world-art/cloud-deck.ts). The light is data, so one set of painters makes
 * the town at dusk (the sun just under the west, on the left) and at sunrise
 * (the sun over the clouds in the east, on the right).
 */
import { hex, mix, type RGB } from "./brush";

/** What stands in the Heights, in its own colours (before the light). */
export const HEIGHTS = {
  // The stones' rock, from the deepest cleft to a lit face.
  rockDeep: hex("#33265c"),
  rock: hex("#66539a"),
  rockLit: hex("#a08cc8"),
  rockBand: hex("#8571b4"),
  crystal: hex("#cdb8ff"),
  root: hex("#4a3552"),
  // Turf: a cool sage, lilac where it thins.
  turf: hex("#8fae9f"),
  turfLit: hex("#c4d6b4"),
  turfDeep: hex("#55707a"),
  path: hex("#cfc0dc"),
  pathDeep: hex("#9a88b4"),
  // The Cloud Deck's marble and gold.
  marble: hex("#d8cfef"),
  marbleShade: hex("#9a89c6"),
  plum: hex("#6c58a6"),
  plumDeep: hex("#4a3a80"),
  gold: hex("#e2be78"),
  goldLit: hex("#ffe9b4"),
  goldDeep: hex("#8a6332"),
  // Houses: plaster, and cloth for their pillow roofs.
  plaster: hex("#efe2dc"),
  plasterShade: hex("#b9a3bc"),
  door: hex("#7c5470"),
  cloth: {
    rose: hex("#dd94a6"),
    butter: hex("#ecca8c"),
    sky: hex("#8fb2d6"),
    lilac: hex("#b49ad8"),
    mint: hex("#9ccbb8"),
  },
  cream: hex("#fbf1e2"),
  // Wood and rope: the dock, the bridges, the airship.
  wood: hex("#8a6078"),
  woodLit: hex("#c0929a"),
  woodDeep: hex("#4d3350"),
  rope: hex("#d9bf98"),
  ropeDeep: hex("#8a6c5c"),
  // Trees: round crowns, lilac and teal.
  leaf: [hex("#8c78c6"), hex("#6ba09c")],
  bark: hex("#5a4258"),
  // A sheep cloud's face, and lamp light.
  face: hex("#54427e"),
  lamp: hex("#ffdf98"),
  lampCore: hex("#fff6da"),
} satisfies Record<string, RGB | RGB[] | Record<string, RGB>>;
export type Cloth = keyof typeof HEIGHTS.cloth;

export interface HeightsLight {
  /** Which side the sun is on: -1 the west (left), 1 the east (right). */
  side: -1 | 1;
  /** The sky from the zenith to the horizon: [part of the way down, colour]. */
  sky: readonly (readonly [number, RGB])[];
  /** The sun's bloom, and where it is as parts of the frame. */
  glow: RGB;
  glowCore: RGB;
  glowAt: readonly [number, number];
  /** The sun's disc in frame (sunrise), or none (it is out of frame). */
  disc: boolean;
  /** How strongly the stars and the moon show, 0..1. */
  stars: number;
  moon: number;
  /** The air far off: what distance turns every colour toward. */
  haze: RGB;
  /** Clouds: the sun's side, the body, the side away, by nearness. */
  cloudLit: RGB;
  cloud: RGB;
  cloudShade: RGB;
  cloudDeep: RGB;
  /** The light on a face turned to the sun, and on one turned away. */
  key: RGB;
  fill: RGB;
  /** Lamps and windows lit, 0..1. */
  lamps: number;
}

export const DUSK: HeightsLight = {
  side: -1,
  sky: [
    [0, hex("#2f2a6b")],
    [0.28, hex("#54458f")],
    [0.55, hex("#9a6aa8")],
    [0.78, hex("#e09aa0")],
    [1, hex("#fbc58c")],
  ],
  glow: hex("#ffc07a"),
  glowCore: hex("#ffe6ae"),
  glowAt: [0.02, 0.55],
  disc: false,
  stars: 1,
  moon: 1,
  haze: hex("#b48cb4"),
  cloudLit: hex("#ffdcb0"),
  cloud: hex("#d2a3bb"),
  cloudShade: hex("#8d74b4"),
  cloudDeep: hex("#5d4c94"),
  key: hex("#ffcf94"),
  fill: hex("#4b3a86"),
  lamps: 1,
};

/** Deep night: the moon is the light, high on the right, and the lamps. */
export const NIGHT: HeightsLight = {
  side: 1,
  sky: [
    [0, hex("#15163f")],
    [0.35, hex("#262560")],
    [0.68, hex("#453f86")],
    [0.88, hex("#6a5da6")],
    [1, hex("#8a78bc")],
  ],
  glow: hex("#7a78c8"),
  glowCore: hex("#a9a4e6"),
  glowAt: [0.71, 0.14],
  disc: false,
  stars: 1,
  moon: 1,
  haze: hex("#5a5296"),
  cloudLit: hex("#bdb6ea"),
  cloud: hex("#8b82c0"),
  cloudShade: hex("#5b5298"),
  cloudDeep: hex("#393270"),
  key: hex("#cfcbff"),
  fill: hex("#2c2660"),
  lamps: 1,
};

/** The night's end: the same moon, and the east paling under it. */
export const FIRST_LIGHT: HeightsLight = {
  ...NIGHT,
  sky: [
    [0, hex("#191a49")],
    [0.35, hex("#302e70")],
    [0.62, hex("#5f5599")],
    [0.82, hex("#ab7faa")],
    [1, hex("#f2b9a4")],
  ],
  glow: hex("#e79f9a"),
  glowCore: hex("#ffcfae"),
  glowAt: [0.8, 0.6],
  stars: 0.4,
  moon: 0.8,
  haze: hex("#8a74ae"),
  cloudLit: hex("#dcb9d2"),
  cloud: hex("#9080c0"),
  cloudShade: hex("#5d539a"),
  cloudDeep: hex("#3a3371"),
};

export const DAWN: HeightsLight = {
  side: 1,
  sky: [
    [0, hex("#7fa6d8")],
    [0.35, hex("#b3bfe6")],
    [0.62, hex("#f0cfd6")],
    [0.84, hex("#ffdcae")],
    [1, hex("#ffeec4")],
  ],
  glow: hex("#ffd98c"),
  glowCore: hex("#fff6d2"),
  glowAt: [0.83, 0.52],
  disc: true,
  stars: 0,
  moon: 0.35,
  haze: hex("#e6cfdc"),
  cloudLit: hex("#fff5ea"),
  cloud: hex("#ecd0da"),
  cloudShade: hex("#ae9ad4"),
  cloudDeep: hex("#9c8cc8"),
  key: hex("#fff0c4"),
  fill: hex("#8877bc"),
  lamps: 0,
};

/** A colour as a face turned `t` toward the sun shows it (1 lit, -1 away). */
export const lit = (col: RGB, t: number, light: HeightsLight): RGB =>
  t >= 0
    ? mix(col, light.key, Math.min(1, t) * 0.42)
    : mix(col, light.fill, Math.min(1, -t) * 0.5);
