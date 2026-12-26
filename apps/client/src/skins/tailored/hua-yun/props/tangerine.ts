import {
  dot,
  group,
  line,
  oval,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/** A tangerine with its leaf on, for luck at New Year, round its middle. */
export const tangerine = (
  k: Kit,
  { at, size = 1, leaf = 1 }: { at: Pt; size?: number; leaf?: 1 | -1 },
) =>
  group(
    line("M0 -8Q0.6 -11 2 -13", "#5b3a14", 2.6) +
      path(
        `M${leaf} -10Q${6 * leaf} -17.4 ${15 * leaf} -14.6Q${11 * leaf} -7.4 ${leaf} -10Z`,
        "#56a83a",
        ' stroke-width="1.7"',
      ) +
      line(
        `M${3 * leaf} -11Q${8 * leaf} -13.6 ${12 * leaf} -13.6`,
        "#c4ec8a",
        1,
      ) +
      oval(
        0,
        0,
        10.6,
        9.2,
        k.radial(
          "tangerine",
          [-3.4, -4, 16],
          [
            [0, "#ffd68a"],
            [0.4, "#ff9a2e"],
            [1, "#d2560e"],
          ],
        ),
        ' stroke-width="1.9"',
      ) +
      dot(0, -7, 2, 1.1, "#a8480c", 0.8) +
      [
        [-5, 3],
        [-1, 5],
        [4, 3.4],
        [6, -1],
        [1.6, 0],
      ]
        .map(([x, y]) => dot(x, y, 0.8, 0.7, "#c2500c", 0.55))
        .join("") +
      dot(-4, -3.8, 2.6, 1.7, "#ffffff", 0.7),
    `translate(${at.join(" ")}) scale(${size})`,
  );
