// The crab king's materials, from its sheet (docs/bosses-own-design/,
// tidelotl-3.webp, B): wet coral shell, cream belly, sand, and toys.
import type { Ramp, Rgb } from "../kit/color";

export type CrabLook = "raid" | "ascendant";
export interface Inks {
  shell: Rgb;
  sand: Rgb;
  toy: Rgb;
  cloth: Rgb;
  pearl: Rgb;
}
export interface Materials {
  shell: Ramp;
  cream: Ramp;
  /** Sand in the sun, sand the water has reached, and sand left to dry. */
  sand: Ramp;
  wet: Ramp;
  dry: Ramp;
  hole: Ramp;
  toy: Ramp;
  cloth: Ramp;
  linen: Ramp;
  pearl: Ramp;
  iris: Ramp;
  rage: Ramp;
  /** The Ascendant's: coral that grows on its castle, lit at its tips. */
  reef?: Ramp;
  brow: string;
  lips: string;
  dark: string;
  blush: string;
  ink: Inks;
}
export const LAGOON: Materials = {
  shell: ["#8c1630", "#d2303a", "#f8604a", "#ff9c78", "#ffd8bc"],
  cream: ["#c07050", "#f0b88c", "#ffe6c4", "#fffaf0"],
  sand: ["#8a5426", "#c98c44", "#f0c272", "#ffe3a4", "#fff6d8"],
  wet: ["#52301c", "#84552c", "#b07c42", "#d3a461", "#f3d9a0"],
  dry: ["#a07c58", "#d3b184", "#f0d9ac", "#fff0cd", "#fffbea"],
  hole: ["#241018", "#3e1c22", "#5e3026"],
  toy: ["#12408c", "#1f74d8", "#4cb0ff", "#b0e2ff", "#ffffff"],
  cloth: ["#0c4a3c", "#168064", "#40c08c", "#a4f0c0"],
  linen: ["#a8a0b8", "#dcd8e8", "#ffffff"],
  pearl: ["#8d7ab4", "#c6b6e2", "#f3ecfa", "#ffffff"],
  iris: ["#0a3a50", "#0f7c94", "#46d0d4", "#c8fff2"],
  rage: ["#a80c50", "#ff2c5c", "#ffb03c", "#fff6b0"],
  brow: "#6a0c24",
  lips: "#4a0a1c",
  dark: "#2c0a18",
  blush: "#ff2c50",
  ink: {
    shell: [98, 16, 30],
    sand: [104, 58, 28],
    toy: [16, 40, 96],
    cloth: [6, 50, 44],
    pearl: [74, 48, 100],
  },
};
/** A gilded one's: its spade is gold, and so is its pearl. Its sand is seen
 *  through GOLD_DUST (build.ts). */
export const GILDED: Materials = {
  ...LAGOON,
  toy: ["#8a4a0c", "#cf8a16", "#f9c234", "#ffe88e", "#fffbe0"],
  pearl: ["#a8620c", "#eaa820", "#ffe07a", "#fffbe4"],
  ink: { ...LAGOON.ink, toy: [92, 44, 6], pearl: [92, 44, 6] },
};
export const GOLD_DUST = 0xffda5c;
/** The Ascendant's: a shell from the deep, black sand with stars in it, and
 *  coral that glows. */
export const ABYSS: Materials = {
  shell: ["#160c44", "#38249a", "#6a4be0", "#a493ff", "#e6e0ff"],
  cream: ["#3c5a9c", "#7ab0e0", "#c4f0fa", "#f4ffff"],
  sand: ["#121a40", "#26376e", "#46619c", "#83a8d8", "#e0f4ff"],
  wet: ["#0a1030", "#182450", "#2c4278", "#5474ac", "#b4dcf8"],
  dry: ["#3c4a78", "#6a80b0", "#a2b8dc", "#d4e4f8", "#ffffff"],
  hole: ["#1ea8b4", "#5ff0e4", "#c8fff6"],
  toy: ["#0a5a68", "#12a0a8", "#4cecdc", "#bafff2", "#ffffff"],
  cloth: ["#7a1464", "#d02c98", "#ff70c4", "#ffc8ec"],
  linen: LAGOON.linen,
  pearl: ["#2a9cb0", "#7ff0e8", "#dcfffa", "#ffffff"],
  iris: ["#04142a", "#0c5a80", "#30c8d0", "#d0fff8"],
  rage: ["#a80c8c", "#ff3cb4", "#ff9ce0", "#ffeefc"],
  reef: ["#8c1870", "#e83c9c", "#ff80b8", "#ffd4e8", "#ffffff"],
  brow: "#120838",
  lips: "#160a40",
  dark: "#0a0626",
  blush: "#ff5cc8",
  ink: {
    shell: [16, 8, 56],
    sand: [8, 14, 44],
    toy: [4, 52, 66],
    cloth: [74, 8, 60],
    pearl: [10, 70, 88],
  },
};
