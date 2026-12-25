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
const SIDE = {
  coat: "M-21 5L-25 -11L-16.4 -8L-16 -25L-7.6 -15L1 -40L7.6 -19L21 -33L20.4 -15.4L38 -23L31.6 -6.6L47 -6L37 6L46 17L31 14Q12 -4 -21 5Z",
  heart:
    "M-13 1.4L-15 -6L-9.6 -4L-9 -14L-3.4 -8.4L2 -24L7 -10L15.6 -18.4L15.4 -8L26.4 -11.6L22.6 -1.4L31.4 0L26 7Q10 -5 -13 1.4Z",
};
/** From behind it falls down the back of the helm as well. */
const FALL = {
  coat: "M-12 -4L-14.6 15L-8.6 12L-11.4 33L-4.6 27L-2 50L3 31L8.6 40L8 21L14.4 24L11 -4Z",
  heart:
    "M-6 -2L-7.4 11L-3.8 9.4L-4.6 23L-.8 20L.4 35L3.2 21L6 25L5 13L8 14L6 -2Z",
};
const drawn = (k: Kit, name: string, shape: typeof FRONT, tall: number) =>
  path(
    shape.coat,
    k.linear(
      name,
      [0, 4, 0, -tall],
      [
        [0, "#e6d8ff"],
        [0.3, STORM.rune],
        [1, "#6a3fd0"],
      ],
    ),
  ) + lit(flat(shape.heart, STORM.hot, 0.95), STORM.rune);

/** How it grows: its size at each stage. */
const SIZE = [0.74, 0.88, 1.01] as const,
  STREAM = [0.92, 0.97, 1.02] as const;
export const plume =
  ({ dir, stage }: TailorView) =>
  (k: Kit) => {
    const size = SIZE[stage - 1];
    if (dir === "left")
      return group(
        drawn(k, "plume", SIDE, 34),
        `translate(103 55) scale(${STREAM[stage - 1]} ${size})`,
      );
    return group(
      drawn(k, "plume", FRONT, 40),
      `translate(100 53) scale(${size})`,
    );
  };
/** From behind it falls down the back of the helm as well, over the steel. */
export const plumeFall =
  ({ stage }: TailorView) =>
  (k: Kit) =>
    group(
      drawn(k, "fall", FALL, -46),
      `translate(100 58) scale(${0.86 + stage * 0.08} ${SIZE[stage - 1]})`,
    );
