// Cragmuff's materials, taken from its painting: oat-cream fleece, a warm
// taupe face, horns of lit amber, dark cloven hooves.
import type { Ramp } from "../kit/color";

export type Fire = [edge: string, heat: string, heart: string];
export interface Materials {
  fleece: Ramp;
  /** The bib, topknot and brows: cleaner and lighter than the coat. */
  cream: Ramp;
  face: Ramp;
  amber: Ramp;
  /** The horns once their light has gone out. */
  dim: Ramp;
  stone: Ramp;
  /** A crack in a horn: its burnt edge, its heat, its heart. */
  ember: Fire;
  /** The same where the wool splits over the heat inside: molten, not red. */
  molten: Fire;
  /** Steam, lit and in shade. */
  steam: [light: string, shade: string];
  /** The stars round its head when it is dizzy. */
  star: Ramp;
  /** The light round the horns, and round the open core: middle to edge. */
  glow: Record<"amber" | "hot", [number, string][]>;
  hoof: Ramp;
  nose: string;
  blush: string;
  iris: Ramp;
  ink: string;
  shade: string;
  line: string;
}
const STAR: Ramp = ["#a35c08", "#e09a1c", "#ffc93c", "#ffe57e", "#fffbe0"];
export const RAID: Materials = {
  fleece: ["#4d3b2c", "#7a6249", "#a58c69", "#cdb78f", "#ead9b4", "#fbf1d6"],
  cream: ["#7d6349", "#b09672", "#d8c39c", "#f0e2c0", "#fdf5de", "#fffdf2"],
  face: ["#3f2a24", "#644639", "#866352", "#a67f6a", "#c39c84", "#dcb9a0"],
  amber: ["#6b2703", "#a94a05", "#df7a0c", "#fba320", "#ffcb52", "#fff0b0"],
  dim: ["#2c2119", "#4c3c2e", "#6d5a46", "#8b775f", "#a8957b", "#c4b397"],
  star: STAR,
  ember: ["#571203", "#ff4a12", "#fff6cf"],
  molten: ["#8f3a04", "#ff9a1c", "#ffeb9c"],
  steam: ["#fffaf0", "#b99a86"],
  stone: ["#3a2a20", "#5d4636", "#836752", "#a98b72", "#cdb298"],
  glow: {
    amber: [
      [0, "rgba(255,226,140,1)"],
      [0.3, "rgba(255,160,50,0.6)"],
      [1, "rgba(255,100,20,0)"],
    ],
    hot: [
      [0, "rgba(255,255,235,1)"],
      [0.25, "rgba(255,220,120,0.75)"],
      [1, "rgba(255,140,30,0)"],
    ],
  },
  hoof: ["#1d1210", "#33221d", "#533a31", "#7b5a4b"],
  nose: "#d99384",
  blush: "#f0665a",
  iris: ["#8a4303", "#d97f08", "#ffc22e", "#fff09a"],
  ink: "#24140f",
  shade: "#3a2618",
  line: "#2e1c13",
};
/** Ascendant Cragmuff: obsidian wool with a violet sheen, magma for amber. */
export const ASCENDANT: Materials = {
  fleece: ["#100d18", "#211c2e", "#352f47", "#4d4563", "#6d6386", "#9a8fb4"],
  cream: ["#241e33", "#3f3754", "#5f5578", "#857a9f", "#aea4c6", "#d6cfe6"],
  face: ["#1f1614", "#372824", "#523d34", "#705647", "#8f715f", "#ad8f7b"],
  amber: ["#4a0a02", "#8f1d05", "#d8440c", "#ff7c1f", "#ffbe48", "#fff0b4"],
  dim: ["#1a1414", "#2c2222", "#443735", "#5c4c48", "#776661", "#93827c"],
  star: STAR,
  ember: ["#250302", "#ff3d0c", "#fff3b8"],
  molten: ["#3d0703", "#ff7a1c", "#ffe08a"],
  steam: ["#f3ecff", "#6f6484"],
  stone: ["#15111d", "#28222f", "#3f3849", "#5c5468", "#81788e"],
  glow: {
    amber: [
      [0, "rgba(255,196,110,1)"],
      [0.3, "rgba(255,98,30,0.62)"],
      [1, "rgba(220,40,10,0)"],
    ],
    hot: [
      [0, "rgba(255,246,214,1)"],
      [0.25, "rgba(255,160,70,0.78)"],
      [1, "rgba(230,60,16,0)"],
    ],
  },
  hoof: ["#0b080d", "#1c1720", "#352d3b", "#5b5063"],
  nose: "#b98476",
  blush: "#f05a3c",
  iris: ["#8f1d05", "#ec5a10", "#ffa52e", "#ffe796"],
  ink: "#0e0808",
  shade: "#0a0712",
  line: "#0a0710",
};
