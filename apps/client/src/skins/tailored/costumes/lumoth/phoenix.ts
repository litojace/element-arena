import { dot, flat, line } from "../../../../champion-redesign/kit";
import { CREAM, GOLD, RED, RED_DEEP, SKY, THREAD } from "./cloth";

/**
 * The robe's round medallion (phượng ổ): a phoenix curled in a ring, its wing
 * open and its long tail feathers swept round under it. Drawn round (0, 0),
 * eight units from the middle to the ring.
 */
const TAIL =
  "M1.4 1.6Q5.6 2.6 5.4 -2.4M0.6 2.4Q4 6.4 6 1.4M-0.8 2.6Q0.6 7 4.4 4.8M-2.2 2Q-3.4 6 0.4 6.4";
export const phoenix = () =>
  dot(0, 0.5, 8.2, 8.2, GOLD.deep, 0.65) +
  dot(0, 0, 7.8, 7.8, RED) +
  flat("M-7.8 0A7.8 7.8 0 0 0 7.8 0Q5 5 0 5Q-5 5 -7.8 0Z", RED_DEEP, 0.4) +
  `<circle r="7" fill="none" stroke="${THREAD}" stroke-width="1"/>` +
  line(TAIL, SKY, 2.1) +
  line(TAIL, CREAM, 0.7) +
  // The wing behind it, its body and its crested head.
  flat("M-0.6 -0.6Q0 -5 4.6 -5.4Q4.4 -1.6 1.4 1.6Z", THREAD) +
  line("M0.6 -1.2Q1.6 -3.4 4 -4.6M1.2 0Q2.6 -1.6 4 -2.8", RED_DEEP, 0.5, 0.8) +
  flat(
    "M-4.4 -4.2Q-2.6 -5.6 -1.6 -3.8Q-1.2 -2.2 0.4 -1.2Q2.4 0.6 0.8 2.6Q-2 3.8 -3 1Q-3.6 -1 -3 -2.6L-5.4 -2.8Z",
    CREAM,
  ) +
  dot(-3, -3.7, 0.5, 0.5, RED_DEEP) +
  line("M-2.4 -5Q-2.2 -6 -1 -6M-1.8 -4.4Q-1 -5.4 0 -5", THREAD, 0.7);
