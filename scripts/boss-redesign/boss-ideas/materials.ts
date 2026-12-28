// The game's own materials, and the brass only the demos use.
import type { Ramp } from "../../../apps/client/src/boss-redesign/kit/color";
import {
  plain,
  type Rgb,
} from "../../../apps/client/src/boss-redesign/sculpt/materials";

export * from "../../../apps/client/src/boss-redesign/sculpt/materials";

/** Old polished brass, as Tidelotl's and Snoozaku's things are made of. */
export const BRASS: Ramp = [
  "#5a2f10",
  "#98601c",
  "#d6992e",
  "#f7cd5c",
  "#fff0b0",
  "#fffdee",
];
export const BRASS_INK: Rgb = [74, 36, 16];
export const brass = plain({
  ramp: BRASS,
  sheen: 0.6,
  wet: 0.95,
  rim: 0.35,
  sky: "#fff4cf",
});
