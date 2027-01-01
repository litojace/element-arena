import type { BodyView } from "../pets/pet-bodies";

/**
 * Sproutling's outline, round and in profile: its body (sproutling.ts) and
 * what is wrapped round it (worn/) are both cut to it.
 */
export const ROUND =
  "M50 38C61 38 69.4 44.6 74.4 56.4C80.6 71.6 74 85.6 50 85.6C26 85.6 19.4 71.6 25.6 56.4C30.6 44.6 39 38 50 38Z";
export const SIDE =
  "M52.6 38C64 38 71 45 74 57C77.6 72 69.4 85.6 50.4 85.6C30.4 85.6 21 74.6 24.4 62.4C25.8 57.6 29 54.4 31.6 50.4C36 42.6 42.6 38 52.6 38Z";
/** Its head's middle where a hat sits. */
export const HEAD_X: Record<BodyView, number> = {
  front: 50,
  front3q: 50,
  side: 52.4,
  back3q: 50,
  back: 50,
};
/** How far the pet has turned from the front in each view (degrees). */
export const TURN: Record<BodyView, number> = {
  front: 0,
  front3q: -42,
  side: -90,
  back3q: -138,
  back: -180,
};
/** Its arm on our side, drawn over its body, in the views that turn it. */
export const NEAR_ARM: Partial<Record<BodyView, "armL" | "armR">> = {
  front3q: "armR",
  side: "armL",
  back3q: "armL",
};
