// What Lumiwick is made of: lantern paper, candle wax and its flame, and the
// brass its lamps are put out with. For the sculptures and for what is drawn
// in the fight alike.
import type { FireTones } from "../../fire/tones";

export const LANTERN = {
  /** Paper, from its shade to where the light comes through it. */
  paper: [0x9a3212, 0xdc642a, 0xf78f40, 0xffc478, 0xffe6b4],
  /** Its red ribbons and trim. */
  ribbon: [0x8a1a0c, 0xd8401c, 0xff7a4a],
  /** Cream wax, set. */
  wax: [0xb98552, 0xe6c190, 0xfbe6bf, 0xfffaf0],
  /** The same wax, still running. */
  melt: [0xc8480f, 0xff8f2c, 0xffcc62, 0xfff3c0],
  /** Sealing wax. */
  seal: [0x6d0d22, 0xaf1c38, 0xe2465c, 0xffa3a8],
  /** A candle's flame, from its edge to its heart. */
  flame: [0xe2481a, 0xff9438, 0xffd66e, 0xfff8dc],
  brass: [0x4f2b0d, 0x94621f, 0xdba548, 0xffe7a6],
  /** Air with the warmth gone out of it. */
  cold: [0x3d7f9f, 0x8eddf0, 0xe8fbff],
  soot: 0x1c0e09,
  line: 0x2c0a04,
} as const;
/** Its fire: a candle's, by lantern light. */
export const LANTERN_FIRE: FireTones = {
  burns: "candle",
  // It has no dark edge: on the terrace at night that would be a muddy line.
  ink: 0xf07a24,
  // Golder than the wax it stands on, or the two run into one another.
  deep: 0xff8a2c,
  body: 0xffb03e,
  gold: LANTERN.flame[2],
  pale: LANTERN.flame[3],
};
