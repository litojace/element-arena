// Lumiwick's materials, taken from its painting: crumpled paper from wine red
// to cream with the fire behind it, a red band studded with gold, gilt
// ribbons, honey eyes.
import type { Ramp } from "../kit/color";

export const LANTERN = {
  /** Its paper, by how much of the light inside comes through. */
  paper: [
    "#7c1f14",
    "#b53a22",
    "#dd6233",
    "#f4934c",
    "#ffc577",
    "#ffe8b4",
    "#fffbe6",
  ],
  /** The same with the fire raging behind it. */
  blazing: [
    "#64100e",
    "#ac2516",
    "#e64e20",
    "#ff8a34",
    "#ffc44e",
    "#ffef9a",
    "#fffef0",
  ],
  /** The same with the flame out. */
  dim: ["#3b2624", "#5f403a", "#876457", "#ad8c78", "#cdb39c", "#e6d5bf"],
  crown: "#a52a1c",
  seam: "#8c2416",
  char: ["#160a08", "#2c1410", "#4d241a", "#83402a"],
  band: ["#560e10", "#931d18", "#c93622", "#ea6238", "#ff9f66"],
  dimBand: ["#2c1719", "#4b2a2a", "#6f443e", "#936459"],
  gold: ["#5a320f", "#a56c1d", "#dca43a", "#ffd878", "#fff7d2"],
  dimGold: ["#3a2c1e", "#66513a", "#927a5a", "#bba684", "#dccdb0"],
  ribbon: ["#5e0f0d", "#a32617", "#d94420", "#f87632", "#ffb566"],
  thread: ["#5a0e0e", "#9c2116", "#d5411f", "#f77a3a"],
  fire: ["#c4380a", "#ff7616", "#ffb12a", "#ffdf68", "#fffbe2"],
  /** What the lids and the lines round the eyes are made of. */
  skin: ["#9c4a24", "#cf7c40", "#f3b36c", "#ffdba0", "#ffefc8", "#fff8e2"],
  iris: ["#4a1604", "#94400a", "#d9801a", "#ffbe45", "#fff0a6"],
  blaze: ["#6a0f04", "#d23c0a", "#ff8a1c", "#ffd84a", "#fffbd0"],
  brow: "#6d2212",
  blush: "#ff6f63",
  mouth: "#6d1712",
  tongue: "#ff7a68",
  tooth: "#fffdf2",
  cream: ["#b08060", "#e6c49c", "#fbe8c8", "#fffaf0"],
  gleam: "#fffdf4",
  dark: "#2a0b06",
  sky: "#fff0c8",
  line: "#3f110b",
  dimLine: "#2a1a18",
} as const satisfies Record<string, string | Ramp>;
export type Materials = typeof LANTERN;
