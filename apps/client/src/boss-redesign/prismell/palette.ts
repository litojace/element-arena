// Prismell's materials, taken from its painting: pearly skin in warm light,
// opal crystal in chambers of violet, sea green, gold and rose, seams of
// gold and of green enamel.
import type { Ramp } from "../kit/color";

export const OPAL = {
  skin: ["#5f4c93", "#8d76be", "#b7a1dc", "#dccdf0", "#f6ecfb", "#fffafc"],
  /** Its face, in the sun. */
  fair: ["#8d6bb0", "#c2a2d2", "#ecd2e6", "#fdeff0", "#fffaf4"],
  /** The warm light on it, and the violet of the hall behind. */
  sun: "#ffe0c4",
  sky: "#a99cff",
  blush: "#ff9494",
  /** Each chamber's own color, shade to light. */
  chambers: [
    ["#5a35a8", "#9466dc", "#c9a2f6", "#f3e2ff"],
    ["#23788f", "#4fb3b8", "#9be3d8", "#e6fff6"],
    ["#b87848", "#e8b478", "#f8dca6", "#fffbe6"],
    ["#a03a8a", "#dc70bc", "#f7b0dc", "#fff0fa"],
    ["#3f55b4", "#7693e8", "#b4cffb", "#f0f8ff"],
    ["#7a4bb0", "#bd8ce4", "#ecc4f4", "#fff2fb"],
  ] satisfies Ramp[],
  /** The same chambers while it is furious: the colors turned on, and hot. */
  blazing: [
    ["#c01a8c", "#ff48b8", "#ff9adf", "#fff0fb"],
    ["#1558d8", "#2fb4ff", "#8cf0ff", "#f0ffff"],
    ["#e0461e", "#ff9a2e", "#ffdc6a", "#fffde0"],
    ["#7c1fe0", "#b45cff", "#deabff", "#faf0ff"],
    ["#0f9a86", "#30e0a4", "#a6ffcc", "#f4fff4"],
    ["#d8245c", "#ff6a80", "#ffb6a8", "#fff4ec"],
  ] satisfies Ramp[],
  /** A gilded one's chambers: champagne, gold, amber and rose gold. */
  gilded: [
    ["#a8620c", "#e8a41e", "#ffd45a", "#fff8d2"],
    ["#b8823a", "#ecc67c", "#ffeebc", "#fffdf0"],
    ["#8e4a08", "#cf7f16", "#f7b53a", "#ffe9a4"],
    ["#b0603c", "#e89a6a", "#ffcfa4", "#fff3e2"],
  ] satisfies Ramp[],
  /** The shell with its light gone. */
  ash: ["#484259", "#6d667f", "#9a93ab", "#c9c4d4"],
  /** Clear glass and pale metal, to take one color whole. */
  clear: ["#a8a8b4", "#d6d6de", "#f4f4f8", "#ffffff"],
  pearl: ["#c8c8d2", "#eeeef4", "#ffffff", "#ffffff"],
  gold: ["#7a4a18", "#c08430", "#f0bd58", "#ffe6a0", "#fffbe0"],
  enamel: ["#2f7a68", "#5fb796", "#a4e6c4", "#e8fff2"],
  lead: ["#3f394e", "#6a6378", "#a19aae", "#cdc8d6"],
  /** Its feelers' glass beads, and its eyes. */
  bead: ["#3d1273", "#6b2bb4", "#9d58e2", "#d3a4ff", "#f6e6ff"],
  iris: ["#1c0a48", "#45209a", "#7b4bdc", "#ad86ff", "#ead9ff"],
  blaze: ["#5c0a4a", "#c21c8a", "#ff56b4", "#ffa8d6", "#fff0f8"],
  heart: ["#a45ad0", "#dca4f4", "#f4dcff", "#ffffff"],
  heartLit: ["#e04c98", "#ff92c0", "#ffd99a", "#fffbe8"],
  mouth: "#7a2f4e",
  tongue: "#ff9db4",
  tooth: "#fffdf6",
  cream: ["#a58cc0", "#d8c6e8", "#f3e8f8", "#fffafc"],
  gleam: "#ffffff",
  dark: "#1d0d3c",
  line: "#3e2a70",
  /** Its shade on the floor. */
  shade: "#101a2d",
} as const;
export type Materials = typeof OPAL;
