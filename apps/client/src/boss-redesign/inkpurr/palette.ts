// Inkpurr's materials, taken from its painting: deep violet ink with lilac
// currents in it, warm lantern gold on its edges, gold eyes, moon and gem.
import type { Ramp } from "../kit/color";

export interface Materials {
  ink: Ramp;
  /** Currents in the ink. */
  flow: string;
  /** Light deep in the belly. */
  deepGlow: string;
  /** The heart of that light, once it is angry. */
  hot: string;
  bright: string;
  /** Lantern light along the edge, and the cool light from above. */
  warm: string;
  cool: string;
  gloss: string;
  gold: Ramp;
  ear: Ramp;
  blush: string;
  mouth: string;
  tongue: string;
  dark: string;
  line: string;
  /** The ink this one wells up in: what a limb of it starts as. */
  within?: Materials;
}
export const NIGHT: Materials = {
  ink: ["#170a3a", "#28125c", "#40208c", "#5f31b4", "#8450d8", "#ab7ef4"],
  flow: "#9a58ee",
  deepGlow: "#a63fd6",
  hot: "#ff6fd2",
  bright: "#c39bff",
  warm: "#ffc070",
  cool: "#a9b6ff",
  gloss: "#f6efff",
  gold: ["#8a4a08", "#cf8212", "#f7b52c", "#ffd95e", "#fff3b4"],
  ear: ["#6d3aa8", "#a468dc", "#d3a2f6", "#f0d3ff"],
  blush: "#ff5f93",
  mouth: "#6a1030",
  tongue: "#ff8a90",
  dark: "#0a0418",
  line: "#0c051f",
};
/** What runs off a gilded one: molten gold. */
export const MOLTEN: Materials = {
  ...NIGHT,
  ink: ["#a9600c", "#d08a16", "#eba624", "#fbc63e", "#ffe27a", "#fff6c8"],
  flow: "#ffd34f",
  bright: "#fff3b0",
  warm: "#fff0b4",
  cool: "#fff8dc",
  gloss: "#fffdf0",
  dark: "#4a2204",
  line: "#3a1a04",
  within: NIGHT,
};
