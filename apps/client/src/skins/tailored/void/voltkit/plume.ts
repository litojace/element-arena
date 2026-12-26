import { flat, group, path } from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit, TailorView } from "../../types";
import { STORM } from "./steel";

/**
 * The storm that brought it back burns out of the helm's crown where another
 * knight wears horsehair: jagged locks of lightning, longer at each stage.
 * Drawn standing on (0, 0), up to 44 tall.
 */
const FRONT = {
  coat: "M-13 2L-19 -13L-11.4 -10.6L-14.6 -27L-6.6 -19.4L-3.4 -44L3.4 -24.6L9.4 -33L8.8 -17L17.4 -19L11.6 -6L14 2Q0 7 -13 2Z",
  heart:
    "M-7 1L-9.4 -8.6L-5.4 -7L-6 -16.6L-1.8 -12L-.6 -28L3 -14.6L6 -19L5.4 -8.6L9 -9.4L6.6 1Q0 4 -7 1Z",
};
/** In profile it streams back over the ear, which hides where it joins. */
const SIDE = {
  coat: "M-27 5L-32 -9L-23.4 -6L-24 -23L-15 -14L-6 -41L0 -23L15 -43.6L16 -28L35 -40L30 -25L41 -27L27 -11L10 4Q-8 -5 -27 5Z",
  heart:
    "M-19 .6L-21.4 -7L-15.6 -4.4L-13.4 -15L-8.6 -9.6L-4 -28L-.6 -15L7 -25L7 -9L-2 0Q-10 -4 -19 .6Z",
};
/**
 * From behind it is one flame: rooted low in the comb, licking out at both
 * sides, and standing over the crown.
 */
const CREST = {
  coat: "M0 47L-7 31L-12.4 33L-10.4 15L-18 17L-15 -2L-20 -17L-11.4 -14L-14.6 -31L-6.6 -23.4L-3.4 -48L3.4 -28.6L9.4 -37L8.8 -21L17.4 -23L13 -5L18 14L10.6 12L12.4 31L7 29Z",
  heart:
    "M0 35L-3.6 23L-6.6 24L-5.4 9L-9.4 9L-7 -5L-9.4 -12.6L-5.4 -11L-6 -20.6L-1.8 -16L-.6 -32L3 -18.6L6 -23L5.4 -12.6L9 -13.4L6.4 -3L9 8L5.4 7L6 22L3.4 21Z",
};
const drawn = (
  k: Kit,
  shape: typeof FRONT,
  [root, tip]: readonly [number, number],
) =>
  path(
    shape.coat,
    k.linear(
      "plume",
      [0, root, 0, tip],
      [
        [0, "#e6d8ff"],
        [0.3, STORM.rune],
        [1, "#6a3fd0"],
      ],
    ),
  ) + lit(flat(shape.heart, STORM.hot, 0.95), STORM.rune);

/** How it grows: its size at each stage. */
const SIZE = [0.74, 0.88, 1.01] as const,
  STREAM = [0.84, 0.93, 1] as const;
export const plume =
  ({ dir, stage }: TailorView) =>
  (k: Kit) => {
    const size = SIZE[stage - 1];
    return dir === "left"
      ? group(
          drawn(k, SIDE, [4, -38]),
          `translate(103 53) scale(${STREAM[stage - 1]} ${size})`,
        )
      : group(drawn(k, FRONT, [4, -40]), `translate(100 53) scale(${size})`);
  };
/** The same flame from behind, over the comb it burns in. */
export const crestFlame =
  ({ stage }: TailorView) =>
  (k: Kit) =>
    group(
      drawn(k, CREST, [40, -44]),
      `translate(100 57) scale(${SIZE[stage - 1]})`,
    );
