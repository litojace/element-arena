import {
  dot,
  flat,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/** A ripe pomegranate split open: its crown, the pith, the seeds like garnets. */
const SEEDS: readonly Pt[] = [
  [-3.6, -3.4],
  [0.4, -4.6],
  [4, -2.8],
  [-5, 0.8],
  [-1.2, -0.4],
  [2.8, 1],
  [5.4, 1.4],
  [-3, 4.2],
  [0.8, 4.4],
  [3.8, 5],
];
export const pomegranate = (
  k: Kit,
  [x, y]: Pt,
  ink: string,
  { lit, base, deep }: { lit: string; base: string; deep: string },
  size = 1,
) =>
  `<g transform="translate(${x} ${y}) scale(${size})">${
    path(
      "M-4 -11.6L-5.4 -18L-1.8 -15.4L0.4 -19.4L2.4 -15.4L6 -17.6L4.4 -11.6Z",
      base,
    ) +
    k.form(
      "M0 -13Q11.6 -13.6 13 -2Q13.4 11.4 0 12.4Q-13.4 11.4 -13 -2Q-11.6 -13.6 0 -13Z",
      k.radial(
        "fruit",
        [-5, -7, 21],
        [
          [0, lit],
          [0.4, base],
          [1, deep],
        ],
      ),
      line("M-9.8 -4.4Q-8.6 -9 -4.6 -10.4", "#ffffff", 1.6, 0.75),
    ) +
    flat(
      "M-7.4 -5.4L-2 -7.8L3.4 -7L7.8 -3.4L8.6 2.6L5 8L-1 8.8L-6.6 5.4L-8.8 0Z",
      ink,
    ) +
    flat(
      "M-6.4 -4.6L-1.8 -6.6L3 -5.8L6.6 -2.8L7.4 2.4L4.4 6.8L-0.8 7.6L-5.8 4.6L-7.6 0Z",
      "#ffe9c4",
    ) +
    SEEDS.map(
      ([sx, sy]) =>
        dot(sx, sy, 2, 2.1, deep) +
        dot(sx, sy - 0.2, 1.5, 1.6, "#f0283f") +
        dot(sx - 0.5, sy - 0.8, 0.5, 0.5, "#ffd0d0"),
    ).join("")
  }</g>`;
