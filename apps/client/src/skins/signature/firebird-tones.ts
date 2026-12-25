import { mixColour } from "../../animation/colour-cycle";
import { seasonLook } from "./season";

/** The Ember Festival firebird's colours (firebird.ts). */
const LOOK = seasonLook("ember");
export const INK = 0x4a1420;
export const FIRE = {
  deep: 0xb3261c,
  base: LOOK.hot,
  lit: 0xffa02e,
  core: LOOK.core,
  white: 0xfff3c4,
};
/** Head and neck: gold, so they stand out from the wing behind them. */
export const GOLD = {
  shade: 0xe58a25,
  base: 0xffc548,
  lit: 0xffe9a0,
  beak: 0xfff3d2,
  horn: 0xd9a45c,
  stripe: 0xc93a22,
};
/** A feather's tones: its shaded half, the half toward the light, its tip. */
export interface Tones {
  shade: number;
  base: number;
  tip: number;
}
/** Wings: deep red at the root of the wing, orange toward its end. */
export const WING = {
  inner: { shade: 0x7c1420, base: 0xb3261c, tip: 0xf0641e },
  outer: { shade: 0xa81f1e, base: 0xe2451c, tip: 0xffb63c },
};
export const CREST: Tones = { shade: 0xe0701f, base: 0xffa02e, tip: 0xffe58a };
export const between = (a: Tones, b: Tones, k: number): Tones => ({
  shade: mixColour(a.shade, b.shade, k),
  base: mixColour(a.base, b.base, k),
  tip: mixColour(a.tip, b.tip, k),
});
