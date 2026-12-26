import { dot, line, path } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { GOLD } from "../kit/gold";
import { INK, ROPE } from "./cloth";

const RING = (r: number) =>
  `<circle cy="1" r="${r}" fill="none" stroke="${INK}" stroke-width="6.2"/><circle cy="1" r="${r}" fill="none" stroke="${GOLD.mid}" stroke-width="3.2"/>`;
/**
 * A balloon's anchor, small and all brass, hung by its ring from the fist at
 * (0, 0): it catches a tree or a tower and holds the ship over it.
 */
export const balloonAnchor = (k: Kit) => {
  const brass = k.linear(
    "brass",
    [-14, 6, 14, 32],
    [
      [0, GOLD.lit],
      [0.45, GOLD.mid],
      [1, GOLD.deep],
    ],
  );
  const arms = "M-13 20Q-12 31 0 31Q12 31 13 20";
  return (
    RING(6) +
    line("M0 8V30", INK, 8.6) +
    line("M0 8V30", GOLD.mid, 5.4) +
    line("M-1.2 9V28", GOLD.lit, 1.4) +
    line("M-8 13H8", INK, 7) +
    line("M-8 13H8", GOLD.mid, 4) +
    dot(-9, 13, 3, 3, INK) +
    dot(9, 13, 3, 3, INK) +
    dot(-9, 13, 1.7, 1.7, GOLD.lit) +
    dot(9, 13, 1.7, 1.7, GOLD.lit) +
    line(arms, INK, 9) +
    line(arms, GOLD.mid, 5.8) +
    line("M-11 23Q-9 29.4 0 29.6", GOLD.lit, 1.4, 0.9) +
    path("M-18.6 21L-13 12.6L-7.6 21.6Z", brass, ' stroke-width="1.9"') +
    path("M18.6 21L13 12.6L7.6 21.6Z", brass, ' stroke-width="1.9"') +
    // A turn of rope where the stock is lashed on.
    line("M-3 9.6L3 11.4M-3 15L3 16.8", ROPE.deep, 3.4) +
    line("M-3 9.6L3 11.4M-3 15L3 16.8", ROPE.lit, 1.6)
  );
};
