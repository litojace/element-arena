// Ramps in time that its motion shares.
import { smooth } from "../kit/color";

/** Up to 1 from `a` to `b`, and back to 0 from `c` to `d`. */
export const span = (t: number, a: number, b: number, c: number, d: number) =>
  smooth(a, b, t) * (1 - smooth(c, d, t));
