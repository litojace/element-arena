// Tidelotl's materials, taken from its painting: wet turquoise skin with
// navy speckles, a cream belly in dappled light, coral gills and a pearl.
import type { Ramp } from "../kit/color";

export type LotlLook = "raid" | "ascendant";
export interface Materials {
  skin: Ramp;
  /** The pale chin and belly, and the light that ripples over them. */
  cream: Ramp;
  ripple: string;
  /** Light from the sky on its wet back, and the gleam itself. */
  sky: string;
  gleam: string;
  speck: string;
  /** Small pale specks between the dark ones, and how strong. */
  star: string;
  starry: number;
  /** Gills, toes, the shell and the fin's edge. */
  coral: Ramp;
  /** The scallop its pearl lies in, and the gills' curls where they aren't their stem's coral. */
  shell: Ramp;
  curls?: Ramp;
  /** The gills once it is angry. */
  hot: Ramp;
  blush: string;
  /** The tail's fin, clear as water. */
  fin: string;
  iris: Ramp;
  pearl: Ramp;
  mouth: string;
  tongue: string;
  tooth: string;
  dark: string;
  line: string;
  /** The glow of its spots when they light up. */
  glow: string;
}
const CORAL = [
  "#a32a4c",
  "#d9486a",
  "#f5748a",
  "#ff9fa8",
  "#ffc9c8",
  "#fff0ea",
];
export const LAGOON: Materials = {
  skin: ["#0a4a5c", "#0f7180", "#1c9c9e", "#38c0b4", "#6edcc8", "#b2f2de"],
  cream: ["#6fae9f", "#bccfae", "#ebe2c4", "#fbf2dc", "#fffcf2"],
  ripple: "#ffe28a",
  sky: "#9fe9ff",
  gleam: "#ffffff",
  speck: "#17607f",
  star: "#d6fff2",
  starry: 0.35,
  coral: CORAL,
  shell: CORAL,
  hot: ["#b3164e", "#ee2f70", "#ff6a86", "#ffa48f", "#ffd9a8", "#fffbe2"],
  blush: "#ff6f7e",
  fin: "#a8ece6",
  iris: ["#04222c", "#0a5058", "#1a8f8c", "#58d2bd", "#c8fbe4"],
  pearl: ["#8a86b4", "#c3b9dc", "#efe0ec", "#fff6f2", "#ffffff"],
  mouth: "#5a1030",
  tongue: "#ff8a9a",
  tooth: "#fffdf2",
  dark: "#062430",
  line: "#063a48",
  glow: "#8ffcff",
};
const GOLD = ["#8a4a0c", "#c47a16", "#f2b02c", "#ffd55e", "#ffeea6", "#fffdea"];
/** Gilded: gold in its own shell, gill curls and freckles, on its own skin. */
export const GILDED: Materials = {
  ...LAGOON,
  shell: GOLD,
  curls: GOLD,
  star: "#ffe9a0",
};
const ABYSS_CORAL = [
  "#1d1a66",
  "#3336a4",
  "#4275d8",
  "#52c6e8",
  "#97f6ee",
  "#ecfffb",
];
/** Ascendant: come up from the deep, dark skin with lights of its own. */
export const ABYSS: Materials = {
  ...LAGOON,
  skin: ["#041426", "#08263f", "#0d4058", "#176475", "#3a969c", "#8adbd2"],
  cream: ["#3d6479", "#6f97a4", "#a2c3c6", "#cfe4df", "#f0fbf4"],
  ripple: "#9dfff0",
  sky: "#7fc4ff",
  speck: "#030d22",
  star: "#8effea",
  starry: 1,
  coral: ABYSS_CORAL,
  shell: ABYSS_CORAL,
  hot: ["#2a1c9c", "#4a4cf0", "#48a4ff", "#6cf2f2", "#bafff6", "#ffffff"],
  blush: "#4fd3e6",
  fin: "#6fd6ec",
  iris: ["#04142a", "#0c3a68", "#1f86b0", "#62e0e0", "#dcfff6"],
  line: "#03182a",
  glow: "#7dffe6",
};
