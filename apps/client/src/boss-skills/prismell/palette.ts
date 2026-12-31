// The glass, the gold and the light of Prismell's attacks: its body's own
// colors (Bosses 2.0's palette for it) and the raid's six, for the sculptures
// and for what is drawn in the fight alike.
import { PRISM_COLORS } from "../../../../../packages/shared/src/raid-prismatail";
import { blend } from "../kit/motion";

export const GLASS = {
  /** Clear glass from its shade to its edge, to be tinted in one color. */
  clear: [0x7c7888, 0xb4b1c0, 0xe2e0ea, 0xffffff],
  /** Black glass, and the violet light on it. */
  smoke: [0x120a22, 0x2a1846, 0x5a3c8c, 0xb48cff],
  gold: [0x7a4a18, 0xc08430, 0xf0bd58, 0xffe6a0],
  /** The sun as it comes through the roof. */
  sun: [0xf6a93c, 0xffd65b, 0xfff3c4],
  white: 0xffffff,
  line: 0x3e2a70,
} as const;

/** Light split by a prism, red to violet. */
export const SPECTRUM = PRISM_COLORS.slice(0, 6);
/** One of the raid's colors, as strong as light on a pale floor must be. */
export const deep = (color: number, k = 0.4) => blend(color, 0x4a2a90, k);
