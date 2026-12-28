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
