import { dot, line, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/** Ripe dates on their stalk: strands that hang from one bowed stem. */
export interface DateTones {
  lit: string;
  base: string;
  deep: string;
}
/** Each date, the back ones first: where it hangs and how it leans. */
const DATES = [
  [-7.6, 9, 24],
  [7.6, 9, -24],
  [0, 8, 0],
  [-10, 14.6, 16],
  [10, 14.6, -16],
  [-4.6, 13.6, 8],
  [4.6, 13.6, -8],
  [-6.6, 20, 10],
  [6.6, 20, -10],
  [0, 19, 0],
  [0, 25.4, 0],
] as const;
export const dateCluster = (
  k: Kit,
  [x, y]: Pt,
  ink: string,
  { lit, base, deep }: DateTones,
  size = 1,
) => {
  const fruit = k.linear(
    "date",
    [-3, -4, 3, 4],
    [
      [0, lit],
      [0.45, base],
      [1, deep],
    ],
  );
  const strands =
    "M0 0Q-1 4 -7.6 7M0 0Q1 4 7.6 7M0 0V8M0 0Q-8 4 -10 12M0 0Q8 4 10 12";
  // The stalk bows over the toes that carry it.
  const stalk = "M-8.6 -3.4Q-5.6 -0.4 0 0Q5 -0.2 8.6 -3.6";
  return `<g transform="translate(${x} ${y}) scale(${size})">${
    line(strands, ink, 3.6) +
    line(strands, "#f0b048", 1.8) +
    line(stalk, ink, 6) +
    line(stalk, "#f0b048", 3.6) +
    line("M-7.4 -3.4Q-5 -1.2 0 -1", "#ffe39a", 1) +
    DATES.map(
      ([dx, dy, turn]) =>
        `<g transform="translate(${dx} ${dy}) rotate(${turn})">${
          dot(0, 0, 4.4, 5.6, ink) +
          dot(0, 0, 3.4, 4.6, fruit) +
          dot(0, -4.2, 1.7, 0.9, "#f0b048") +
          dot(-1.1, -1.4, 0.8, 1.5, "#ffffff", 0.75)
        }</g>`,
    ).join("")
  }</g>`;
};
