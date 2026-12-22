// Cragmuff's materials, taken from its painting: oat-cream fleece, a warm
// taupe face, horns of lit amber, dark cloven hooves.
import type { Ramp } from "../kit/color";

export interface Materials {
  fleece: Ramp;
  /** The bib, topknot and brows: cleaner and lighter than the coat. */
  cream: Ramp;
  face: Ramp;
  amber: Ramp;
  hoof: Ramp;
  nose: string;
  blush: string;
  iris: Ramp;
  ink: string;
  shade: string;
  line: string;
}
export const RAID: Materials = {
  fleece: ["#4d3b2c", "#7a6249", "#a58c69", "#cdb78f", "#ead9b4", "#fbf1d6"],
  cream: ["#7d6349", "#b09672", "#d8c39c", "#f0e2c0", "#fdf5de", "#fffdf2"],
  face: ["#3f2a24", "#644639", "#866352", "#a67f6a", "#c39c84", "#dcb9a0"],
  amber: ["#6b2703", "#a94a05", "#df7a0c", "#fba320", "#ffcb52", "#fff0b0"],
  hoof: ["#1d1210", "#33221d", "#533a31", "#7b5a4b"],
  nose: "#d99384",
  blush: "#f0665a",
  iris: ["#8a4303", "#d97f08", "#ffc22e", "#fff09a"],
  ink: "#24140f",
  shade: "#3a2618",
  line: "#2e1c13",
};
