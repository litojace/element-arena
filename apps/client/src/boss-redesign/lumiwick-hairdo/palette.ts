// Its materials: scorched paper, brass, red streamers and hair of fire.
import type { Ramp } from "../kit/color";
import { tones } from "../kit/solid";

/** Every outline but the fire's, which is a dark ember. */
export const LINE = "#3d0f0a";
export const FIRE_LINE = "#6a1408";

export const PAPER_TONES: Ramp = [
  "#7c1712",
  "#c23416",
  "#f0641f",
  "#ff973a",
  "#ffc266",
  "#ffe9ac",
];
/** The same with no fire behind it. */
export const COLD_TONES: Ramp = [
  "#3a2422",
  "#5f3a34",
  "#8a5a4a",
  "#ad7e68",
  "#cba78c",
  "#e4ceb2",
];
export const HEAT_TONES: Ramp = [
  "#b81c0c",
  "#e2430f",
  "#ff7a1a",
  "#ffae2e",
  "#ffdc5c",
  "#fff6bd",
];
export const BRASS = tones([
  "#5a2a08",
  "#a4600f",
  "#e2a02a",
  "#ffd766",
  "#fff6cc",
]);
export const STREAMER: Ramp = [
  "#7c120e",
  "#b3201a",
  "#e23c22",
  "#ff7a3c",
  "#ffb765",
];
export const HEM = "#ffcf5a";
export const GLOW = [255, 232, 150] as const;
export const CHAR = [44, 16, 14] as const;
export const SCORCH = [104, 34, 18] as const;
export const EMBER = [255, 196, 74] as const;
