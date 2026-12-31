import { mixHex } from "../../../../champion-markings";
import type { ClosedPaw } from "../../closed-paw";

/**
 * The fur of a paw drawn anew, as the plush bodies mix theirs from a skin's
 * palette (champion-redesign/plush/base.ts furOf).
 */
export const pawFur = (
  light: string,
  mid: string,
  dark: string,
): ClosedPaw["fur"] => ({
  lit: mixHex(light, mid, 0.15),
  mid,
  deep: mixHex(mid, dark, 0.26),
  ink: dark,
});
