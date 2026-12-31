import {
  dot,
  group,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fading, fold } from "../../folds";
import type { Kit } from "../../types";
import { INK, WHITE } from "./cloth";

/**
 * A white cotton cloth (mulsugeon) bound over the crown and tied behind, and
 * the diver's one-pane goggles in their brass rim, pushed up on the brow.
 */
const CLOTH: Record<RedesignView, string> = {
  down: "M57.4 80Q57 61 71 50.6Q84 42.6 100 42.6Q116 42.6 129 50.6Q143 61 142.6 80Q124 63.6 100 63.6Q76 63.6 57.4 80Z",
  left: "M62.4 71.6Q62 57.6 74 49.4Q87 41.8 104 43.6Q126 47 137 64Q143.6 75 142 91Q134 78.6 117 70.6Q91 59.6 62.4 71.6Z",
  up: "M56.4 80Q56 61 71 50.6Q84 42.6 100 42.6Q116 42.6 129 50.6Q144 61 143.6 80Q124 93.6 100 93.6Q76 93.6 56.4 80Z",
};
const FOLDS: Record<
  RedesignView,
  readonly (readonly [readonly Pt[], number])[]
> = {
  down: [
    [
      [
        [76, 47],
        [68, 57],
        [63, 71],
      ],
      5,
    ],
    [
      [
        [124, 47],
        [132, 57],
        [137, 71],
      ],
      -5,
    ],
    [
      [
        [100, 43],
        [101, 53],
        [100, 63],
      ],
      4,
    ],
  ],
  left: [
    [
      [
        [84, 45],
        [104, 52],
        [138, 76],
      ],
      -5,
    ],
    [
      [
        [76, 52],
        [100, 57],
        [137, 84],
      ],
      -4,
    ],
  ],
  up: [
    [
      [
        [70, 53],
        [82, 70],
        [97, 83],
      ],
      -5,
    ],
    [
      [
        [130, 53],
        [118, 70],
        [103, 83],
      ],
      5,
    ],
  ],
};
/** Where it is tied, and how its two ends hang. */
const TIED: Partial<Record<RedesignView, readonly [Pt, readonly string[]]>> = {
  left: [
    [139.6, 82],
    [
      "M138 82Q149 84 157 96L149.6 99.6Q145 90 137 86Z",
      "M137 84Q143 92 142 107L134.6 104.6Q136 94 134 87Z",
    ],
  ],
  up: [
    [100, 85],
    [
      "M97 86Q92 96 80 104L87 110Q97 100 101 89Z",
      "M103 86Q108 96 120 102L113.6 109Q103 100 99 89Z",
    ],
  ],
};
const knot = (k: Kit, dir: RedesignView) => {
  const tied = TIED[dir];
  if (!tied) return "";
  const [[x, y], ends] = tied;
  return (
    ends
      .map((d, i) =>
        k.form(
          d,
          clothFill(k, `end${i}`, WHITE, [x - 14, y, x + 14, y + 16]),
          "",
        ),
      )
      .join("") +
    k.form(
      `M${x - 6} ${y - 4}Q${x} ${y - 7.4} ${x + 6} ${y - 4}Q${x + 8} ${y} ${x + 5.4} ${y + 4.6}Q${x} ${y + 7} ${x - 5.4} ${y + 4.6}Q${x - 8} ${y} ${x - 6} ${y - 4}Z`,
      clothFill(k, "knot", WHITE, [x - 7, y - 5, x + 7, y + 6]),
      line(
        `M${x - 2} ${y - 5}Q${x + 0.6} ${y} ${x - 2} ${y + 5.6}`,
        WHITE.deep,
        1.1,
        0.9,
      ),
    )
  );
};
/** The rubber band that holds the goggles, round the cloth. */
const BAND: Record<RedesignView, readonly Pt[]> = {
  down: [
    [58, 72],
    [76, 58.6],
    [100, 54.6],
    [124, 58.6],
    [142, 72],
  ],
  left: [
    [64, 60],
    [88, 55],
    [116, 61],
    [142, 80],
  ],
  up: [
    [57, 72],
    [76, 80],
    [100, 82.6],
    [124, 80],
    [143, 72],
  ],
};
const band = (dir: RedesignView) => {
  const d = smooth(BAND[dir], false);
  return (
    line(d, INK, 5) + line(d, "#4b5a78", 2.6) + line(d, "#8fa3c9", 0.8, 0.8)
  );
};
/** One pane of glass for both eyes, the sea and the sky in it. */
const goggles = (k: Kit) =>
  k.form(
    "M-21 0Q-21 -9.4 -11 -10.4Q0 -8.8 11 -10.4Q21 -9.4 21 0Q21 9.6 11 10Q4 10 0 6Q-4 10 -11 10Q-21 9.6 -21 0Z",
    k.linear(
      "brass",
      [-16, -10, 14, 11],
      [
        [0, "#fff3bd"],
        [0.4, "#e2ad45"],
        [1, "#8a5718"],
      ],
    ),
    `<path d="M-17.4 0Q-17.4 -6.4 -10.4 -7Q0 -5.4 10.4 -7Q17.4 -6.4 17.4 0Q17.4 6.4 10.6 6.6Q5 6.6 0 2.4Q-5 6.6 -10.6 6.6Q-17.4 6.4 -17.4 0Z" fill="${k.linear(
      "glass",
      [-10, -7, 8, 8],
      [
        [0, "#eafcff"],
        [0.4, "#7fd3ea"],
        [1, "#23628f"],
      ],
    )}" stroke="${INK}" stroke-width="1.3"/>` +
      line(
        "M-13.4 -1.6Q-12.6 -4.6 -8.4 -4.8M7 -3.8L3.6 0.4M11 -4L6.4 2.6",
        "#ffffff",
        1.6,
        0.9,
      ) +
      dot(-19.2, 0, 0.9, 0.9, "#6d430d") +
      dot(19.2, 0, 0.9, 0.9, "#6d430d"),
  );
const PUSHED_UP: Partial<Record<RedesignView, string>> = {
  down: "translate(100 57.4) scale(.92)",
  left: "translate(77.6 57) rotate(-8) scale(.74 1)",
};
export const headCloth = (dir: RedesignView) => (k: Kit) => {
  const at = PUSHED_UP[dir];
  return (
    (dir === "left" ? knot(k, dir) : "") +
    k.form(
      CLOTH[dir],
      clothFill(k, "cloth", WHITE, [64, 48, 138, 78]),
      FOLDS[dir]
        .map(([run, wide], i) =>
          fold(k, `c${i}`, run, wide, WHITE, { depth: 0.6, crease: 1.1 }),
        )
        .join("") +
        (dir === "up"
          ? ""
          : fading(
              k,
              "clothfar",
              [
                [130, 50],
                [142, 64],
                [143, 90],
              ],
              -13,
              WHITE.deep,
              0.6,
              true,
            )) +
        band(dir),
    ) +
    (dir === "up" ? knot(k, dir) : "") +
    (at ? group(goggles(k), at) : "")
  );
};
