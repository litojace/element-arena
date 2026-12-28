// Its materials: striped paper, brass, iron, red ribbons and coals.
import type { Ramp } from "../kit/color";
import { tones } from "../kit/solid";

/** Every outline but the fire's, which is a dark ember. */
export const LINE = "#3d0f0a";
export const FIRE_LINE = "#6a1408";

export const RED_TONES: Ramp = [
  "#5c0f14",
  "#96201a",
  "#d23c20",
  "#f56a2c",
  "#ff9a48",
  "#ffd48a",
];
export const CREAM_TONES: Ramp = [
  "#9a4a26",
  "#dc8c48",
  "#ffc877",
  "#ffe7ae",
  "#fff5d2",
  "#fffdf0",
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
export const IRON = tones([
  "#1c1418",
  "#43363c",
  "#74656a",
  "#a8979a",
  "#e0cfc4",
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
export const SCORCH = [112, 42, 20] as const;
