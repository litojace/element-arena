/**
 * Candlewax Peaks' colours and light (chapter 6; docs/story/chapter-6.md on
 * claude/story-design: "Always dusk: the light is low and warm from the
 * lava below, the sky deep orange going to crimson"). The materials are the
 * Sky Terrace court's own (world-art/sky-terrace.ts): dressed basalt, pale
 * wax, obsidian, lava under a crust; lifted a little, so a figure of any
 * colour reads in front of them.
 *
 * Light: the last of the sun low in the west (the left), and the lava's
 * glow from beneath. Lit faces turn left; shade falls to the right.
 */
import {
  UNIT,
  clamp01,
  hex,
  mix,
  shadowLayer,
  type Ctx,
  type RGB,
} from "./brush";

export const PEAKS = {
  // Basalt, from its deepest crack to its lit edge.
  basaltDeep: hex("#241a29"),
  basaltShade: hex("#3b3142"),
  basalt: hex("#605660"),
  basaltLit: hex("#8f7d80"),
  // Ash: the paths, the benches' tops, the square's flags.
  ash: hex("#a28a85"),
  ashLit: hex("#c9ab98"),
  ashShade: hex("#6d5a62"),
  // Old candle-wax.
  wax: hex("#e4c295"),
  waxLit: hex("#f8dcab"),
  waxShade: hex("#b98a6c"),
  waxDeep: hex("#7d5a58"),
  wick: hex("#2e2226"),
  // Obsidian.
  glass: hex("#3a3048"),
  glassLit: hex("#8f7f9e"),
  // The village's stone and wood.
  stone: hex("#93807d"),
  stoneShade: hex("#5b4a55"),
  wood: hex("#7a5138"),
  woodLit: hex("#a9764c"),
  woodShade: hex("#472f2b"),
  iron: hex("#40363f"),
  ironLit: hex("#7d6c70"),
  // Chestnut trees in their autumn colours.
  leafDeep: hex("#6b2f24"),
  leaf: hex("#a8502b"),
  leafLit: hex("#dc8a3c"),
  bark: hex("#4b332f"),
  // Fire and lava.
  lavaCore: hex("#ffe08a"),
  lava: hex("#ff9a3a"),
  lavaDeep: hex("#d6431d"),
  flame: hex("#ffc35a"),
  // Paper: lanterns, a wish.
  paper: hex("#f1dfbd"),
  paperShade: hex("#b9977c"),
  cord: hex("#8e2f2a"),
} satisfies Record<string, RGB>;

/** The roofs' glazed tiles: each house its own, the whole street warm. */
export const ROOFS = {
  rust: hex("#a8492f"),
  honey: hex("#bd8436"),
  plum: hex("#714057"),
  slate: hex("#54586f"),
  brick: hex("#8c3b36"),
} satisfies Record<string, RGB>;
export type Roof = keyof typeof ROOFS;

/** One time of day here: what its light and its shade turn a colour toward. */
export interface PeaksLight {
  /** The sky from the zenith to the horizon: [part of the way down, colour]. */
  sky: readonly (readonly [number, RGB])[];
  /** What a lit face, a shaded face and a far thing turn toward. */
  sun: RGB;
  shade: RGB;
  haze: RGB;
  /** How dark every colour stands before its own light: 0 (day) to 1. */
  dark: number;
  /** The clouds' lit side, body and underside. */
  cloud: readonly [RGB, RGB, RGB];
  /** How many stars show, 0 to 1. */
  stars: number;
}

export const DUSK: PeaksLight = {
  sky: [
    [0, hex("#3a2352")],
    [0.2, hex("#6d2c55")],
    [0.42, hex("#b2424a")],
    [0.66, hex("#ea7440")],
    [0.86, hex("#ffae58")],
    [1, hex("#ffd08a")],
  ],
  sun: hex("#ffc48a"),
  shade: hex("#2a1733"),
  haze: hex("#d9775a"),
  dark: 0,
  cloud: [hex("#ffb375"), hex("#a64a58"), hex("#5d2c55")],
  stars: 0.35,
};
/** Late: the festival's end, the climb by night. */
export const NIGHT: PeaksLight = {
  sky: [
    [0, hex("#141233")],
    [0.35, hex("#25204f")],
    [0.68, hex("#4a2f63")],
    [0.9, hex("#83435f")],
    [1, hex("#b25f56")],
  ],
  sun: hex("#c9b2dc"),
  shade: hex("#0f0d28"),
  haze: hex("#4b3563"),
  dark: 0.42,
  cloud: [hex("#6b5a8e"), hex("#3a3060"), hex("#231d46")],
  stars: 1,
};
/** First light, from the west side's hill-shadow: rose and pale gold. */
export const DAWN: PeaksLight = {
  sky: [
    [0, hex("#6b7fb4")],
    [0.35, hex("#b59bc0")],
    [0.66, hex("#f0b3a0")],
    [0.88, hex("#ffd8a4")],
    [1, hex("#ffeac2")],
  ],
  sun: hex("#ffe6bd"),
  shade: hex("#3d2c52"),
  haze: hex("#e0b0a4"),
  dark: 0,
  cloud: [hex("#fff0d6"), hex("#e2b3b0"), hex("#b48fae")],
  stars: 0.06,
};

/** A colour in `light`: turned toward its sun (k > 0) or its shade (k < 0). */
export function under(light: PeaksLight, col: RGB, k: number): RGB {
  const lit =
    k >= 0
      ? mix(col, light.sun, clamp01(k) * 0.9)
      : mix(col, light.shade, clamp01(-k));
  return light.dark ? mix(lit, light.shade, light.dark) : lit;
}
/** `under`, then paled by the air between: `far` 0 (near) to 1. */
export const aired = (light: PeaksLight, col: RGB, k: number, far = 0): RGB =>
  mix(under(light, col, k), light.haze, clamp01(far));

/** Shade cast on ground or wall here: violet-brown, one soft layer. */
export const peaksShade = (
  c: Ctx,
  draw: (s: Ctx) => void,
  a = 0.45,
  blur = 5 * UNIT,
) => shadowLayer(c, draw, a, blur, "30,14,34");
