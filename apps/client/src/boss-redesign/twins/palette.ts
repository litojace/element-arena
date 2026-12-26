// What the Storm Twins are made of: clear jelly with a storm in it, Fizz's
// honey gold and Crackle's deep-sea blue.
import type { EyeColors } from "../kit/eye";
import type { MouthColors } from "../kit/mouth";
import type { Rgb } from "../kit/color";

/** Clear jelly in one light. */
export interface Glass {
  /** In its depths, through its middle, and where the light pools. */
  deep: Rgb;
  body: Rgb;
  pale: Rgb;
  /** The pastel its skin turns at a slant. */
  sheen: Rgb;
  /** Its bright edge. */
  edge: Rgb;
  /** How solid its middle is. */
  solid: number;
}
export type Mood = "calm" | "storm";
export const MOODS: Mood[] = ["calm", "storm"];

export interface TwinColors extends EyeColors, MouthColors {
  glass: Record<Mood, Glass>;
  /** The second frill and the roots, deep under the bell. */
  under: Record<Mood, Glass>;
  line: Record<Mood, string>;
  bolt: Rgb;
  blush: string;
  /** Its iris when it blazes. */
  blaze: EyeColors["iris"];
  /** "#rrggbb" of its light, and of the lightning in its jelly. */
  glow: string;
  spark: string;
  /** Its jelly in the second chapter, as a tint over the calm one. */
  charged: number;
}

export const COLORS: Record<"fz" | "ck", TwinColors> = {
  fz: {
    glass: {
      calm: {
        deep: [226, 138, 30],
        body: [255, 206, 74],
        pale: [255, 242, 172],
        sheen: [255, 206, 178],
        edge: [255, 251, 226],
        solid: 0.95,
      },
      storm: {
        deep: [168, 62, 14],
        body: [244, 138, 30],
        pale: [255, 212, 106],
        sheen: [255, 128, 84],
        edge: [255, 246, 196],
        solid: 0.96,
      },
    },
    under: {
      calm: {
        deep: [196, 96, 10],
        body: [250, 166, 34],
        pale: [255, 214, 92],
        sheen: [255, 184, 96],
        edge: [255, 238, 170],
        solid: 0.96,
      },
      storm: {
        deep: [136, 44, 8],
        body: [226, 106, 16],
        pale: [255, 184, 58],
        sheen: [255, 116, 58],
        edge: [255, 230, 146],
        solid: 0.94,
      },
    },
    line: { calm: "#b9701a", storm: "#7a300a" },
    bolt: [255, 252, 226],
    blush: "#ff7f6a",
    glow: "#ffd660",
    spark: "#ff8a10",
    charged: 0xffdc9c,
    skin: ["#e08a1e", "#ffca58", "#fff0be"],
    iris: ["#5a2106", "#a8480c", "#f08a1c", "#ffd35c"],
    blaze: ["#d8480c", "#ff9a1c", "#ffe66a", "#fffbd8"],
    gleam: "#ffffff",
    dark: "#4a2008",
    sky: "#bfe8ff",
    mouth: "#8a2413",
    tongue: "#ff8f7a",
    tooth: "#fffdf4",
    cream: ["#c98a3a", "#ffe9b8", "#ffffff"],
  },
  ck: {
    glass: {
      calm: {
        deep: [42, 96, 206],
        body: [108, 182, 250],
        pale: [206, 236, 255],
        sheen: [198, 178, 255],
        edge: [240, 252, 255],
        solid: 0.95,
      },
      storm: {
        deep: [28, 34, 134],
        body: [62, 98, 222],
        pale: [142, 190, 255],
        sheen: [156, 104, 246],
        edge: [226, 244, 255],
        solid: 0.96,
      },
    },
    under: {
      calm: {
        deep: [22, 66, 178],
        body: [48, 136, 238],
        pale: [122, 206, 255],
        sheen: [130, 150, 250],
        edge: [206, 242, 255],
        solid: 0.96,
      },
      storm: {
        deep: [16, 22, 104],
        body: [44, 66, 188],
        pale: [92, 152, 250],
        sheen: [120, 80, 226],
        edge: [190, 226, 255],
        solid: 0.94,
      },
    },
    line: { calm: "#2c5cb0", storm: "#1a256c" },
    bolt: [236, 250, 255],
    blush: "#b48cf2",
    glow: "#78beff",
    spark: "#2f74ff",
    charged: 0xb4c6ff,
    skin: ["#2a60ce", "#6cb6fa", "#ceecff"],
    iris: ["#0c2a80", "#1c5ad0", "#3f9bf6", "#a8e6ff"],
    blaze: ["#3a5cf0", "#6cc4ff", "#cdf6ff", "#ffffff"],
    gleam: "#ffffff",
    dark: "#14235e",
    sky: "#bfe8ff",
    mouth: "#243c96",
    tongue: "#8fb0ff",
    tooth: "#f8fcff",
    cream: ["#5a7cc4", "#d8ecff", "#ffffff"],
  },
};
