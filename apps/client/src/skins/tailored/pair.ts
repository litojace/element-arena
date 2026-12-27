import { mirrored } from "../../champion-redesign/kit";
import type { TailorView } from "./types";

/**
 * Two of a kind, one on each side (wings, a cloak's halves). `one` is drawn on
 * the viewer's right; in profile only it is seen. From behind the pair is the
 * front's drawing turned round whole, so that one texture serves both views
 * (animation/mirrored-art.ts).
 */
export const paired = (dir: TailorView["dir"], one: string, other = one) => {
  if (dir === "left") return one;
  return fromBehindToo(dir, one + mirrored(other));
};
/** Any drawing that is the same in front and behind but for being mirrored. */
export const fromBehindToo = (dir: TailorView["dir"], art: string) =>
  dir === "up" ? mirrored(art) : art;
