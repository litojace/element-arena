import {
  dot,
  group,
  line,
  path,
  type Pt,
} from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/**
 * A yuzu, the knobbly yellow citrus of a winter bath: not quite round, its skin
 * dimpled, a dent at the stalk and one leaf still on it.
 */
const SKIN =
    "M0 -9.4Q3.4 -11 7 -8.4Q11.6 -5 11.2 0.6Q11 6 6.8 8.8Q2.6 11 -1.6 10Q-7.6 9.6 -10.2 5Q-12.4 0 -9.8 -5Q-7 -9.8 -2.6 -9.8Q-1 -9.8 0 -9.4Z",
  DIMPLES: readonly Pt[] = [
    [-5.4, 1.6],
    [-1.6, 5.4],
    [3.4, 2.4],
    [6.4, 5.2],
    [2, -2.4],
    [7.6, -1.2],
    [-6.6, 5.6],
    [-2, 0],
  ];
export const yuzu = (
  k: Kit,
  name: string,
  {
    at,
    size = 1,
    ink,
    leaf,
  }: { at: Pt; size?: number; ink: string; leaf?: 1 | -1 },
) =>
  group(
    (leaf
      ? group(
          line("M0 -8.4L0.6 -12.4", ink, 4) +
            line("M0 -8.4L0.6 -12.4", "#7d8f3a", 1.8) +
            path(
              "M0.6 -12Q4 -19.4 13.4 -18.6Q12.4 -10.4 3.4 -10.4Q1.4 -10.8 0.6 -12Z",
              "#4f9a4a",
              ` stroke="${ink}" stroke-width="1.7"`,
            ) +
            line("M2.4 -12.2Q6.6 -14 11 -16.8", "#b9e08c", 1.1),
          `scale(${leaf} 1)`,
        )
      : "") +
      k.form(
        SKIN,
        k.radial(
          name,
          [-3.4, -4, 16],
          [
            [0, "#fff3a0"],
            [0.4, "#ffd637"],
            [1, "#df9312"],
          ],
        ),
        DIMPLES.map(([x, y]) => dot(x, y, 0.8, 0.7, "#c98410", 0.55)).join("") +
          dot(-4.4, -4.6, 2.6, 1.7, "#ffffff", 0.8) +
          (leaf ? line("M-3 -8Q0 -5.6 3.2 -8", "#c98410", 1.2, 0.7) : ""),
      ),
    `translate(${at.join(" ")}) scale(${size})`,
  );
