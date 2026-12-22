// Snoozaku's materials, taken from its painting: short lavender fur in low
// morning sun, a cream saddle, a starry knit cap with a wool brim.
import type { Ramp } from "../kit/color";

export const DREAM = {
  fur: ["#3a2a72", "#54429a", "#7560bd", "#9780d8", "#bca4ee", "#e6cdf8"],
  saddle: ["#8f6a86", "#c79d98", "#ecc9ae", "#fbe6c8", "#fff6e2"],
  /** The low sun on the fur's tips, and the violet of the sky behind it. */
  sun: "#ffd3b4",
  sky: "#a9a4ff",
  blush: "#ff6fae",
  /** The trunk's end, the ears' insides. */
  rose: ["#7a2f62", "#b1518a", "#dc7fae", "#f7b0cb", "#ffdcea"],
  knit: ["#1f1550", "#30237a", "#4836a0", "#6350c2", "#8a78de", "#b8a8f4"],
  wool: ["#a87f86", "#d2b0a2", "#f0dcc2", "#fff3dd", "#fffdf4"],
  gold: ["#8a4a14", "#c98322", "#f3b93e", "#ffe08a", "#fff8d6"],
  nail: ["#a98088", "#e2bfae", "#f8e4cd", "#fff8ea"],
  iris: ["#1c0c48", "#43209c", "#7a45e0", "#a884ff", "#e6d6ff"],
  /** Its eyes once it is wide awake and furious. */
  blaze: ["#3a0a5c", "#8a24c8", "#d65cff", "#ff9cf0", "#fff0fb"],
  brow: "#3b2560",
  mouth: "#7a2038",
  tongue: "#ff93ae",
  tooth: "#fffaf0",
  cream: ["#a87f86", "#d2b0a2", "#f0dcc2", "#fff3dd", "#fffdf4"],
  gleam: "#ffffff",
  dark: "#170b3a",
  line: "#2c1c5e",
  /** Dream clouds, and the gray storm they turn to, white at its tops. */
  cloud: ["#8d7cd6", "#b7a6f0", "#ddd2ff", "#ffffff"],
  storm: ["#30354a", "#6d748c", "#b9bfd0", "#f4f6fb"],
  spark: "#fff0a8",
} satisfies Record<string, Ramp | string>;
export type Materials = typeof DREAM;
/** A gilded one's: its cap's twist and pompom spun of gold, over its own violet. */
export const GILDED: Materials = {
  ...DREAM,
  wool: ["#8a4a0c", "#c9831a", "#f3b52e", "#ffdc74", "#fff6cc"],
  gold: ["#a8600e", "#e09a1c", "#ffd23e", "#ffee9a", "#fffce4"],
};
