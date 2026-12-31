import {
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * Half of a pine board just broken in a gyeokpa: boards part along the grain,
 * so one long edge is torn into splinters and the others are sawn. It stands
 * upright round (0, 0), 14 wide and 34 high, torn on its right.
 */
const PINE = {
  lit: "#ffeec2",
  base: "#ecc27c",
  deep: "#a8713a",
  raw: "#fff8e2",
};
const HALF =
  "M-7 -17H5.4L7.6 -13L4.8 -10.6L8.4 -6L5.2 -3.4L7.4 1.4L4.8 4L8 8.6L5 11L6.6 17H-7Z";
const TORN =
  "M5.4 -17L7.6 -13L4.8 -10.6L8.4 -6L5.2 -3.4L7.4 1.4L4.8 4L8 8.6L5 11L6.6 17H3.6L2.4 10.4L4 7.6L2 3.4L3.6 0.8L2.2 -4L4 -6.4L2 -11L3.6 -13.4L2.8 -17Z";
const GRAIN =
  "M-4.4 -15.6Q-3.8 -4 -4.6 15.6M-1.8 -15.6Q-0.4 -9 -1.4 -1Q-2.4 8 -1 15.6M0.8 -15.6Q1.4 -12 0.6 -8M0.4 6Q1.2 11 0.6 15.6";
export const pineBoard = (
  k: Kit,
  name: string,
  {
    at: [x, y],
    turn,
    size,
    flip,
    ink,
  }: {
    at: Pt;
    turn: number;
    size: number;
    /** Torn on its left. */
    flip?: boolean;
    ink: string;
  },
) =>
  group(
    path(
      HALF,
      k.linear(
        name,
        [-7, -10, 8, 12],
        [
          [0, PINE.lit],
          [0.5, PINE.base],
          [1, "#d39c56"],
        ],
      ),
      ` stroke="${ink}" stroke-width="2.1"`,
    ) +
      line(GRAIN, PINE.deep, 0.9, 0.6) +
      flat("M-3.2 -5a1.5 2.6 0 1 0 3 0a1.5 2.6 0 1 0 -3 0Z", PINE.deep, 0.65) +
      flat(TORN, PINE.raw) +
      line(
        "M2.4 10.4L4 7.6L2 3.4L3.6 0.8L2.2 -4L4 -6.4L2 -11L3.6 -13.4",
        PINE.deep,
        0.9,
        0.8,
      ) +
      line("M-5.6 -15.4V15.4", PINE.raw, 1.2, 0.8),
    `translate(${x} ${y}) rotate(${turn}) scale(${flip ? -size : size} ${size})`,
  );
