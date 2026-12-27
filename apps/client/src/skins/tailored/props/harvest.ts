import {
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import { lit } from "../glow";
import type { Kit } from "../types";

/** What a farmer brings in from the field: the sickle, and a sheaf of rice. */
interface Placed {
  at: Pt;
  size: number;
  turn?: number;
  /** Turned over, as from behind. */
  over?: boolean;
}
const placed = (art: string, { at, size, turn = 0, over }: Placed) =>
  group(
    art,
    `translate(${at.join(" ")}) rotate(${turn}) scale(${over ? -size : size} ${size})`,
  );

/** The liềm, held at the origin: a toothed blade bent round to its point. */
export const sickle = (k: Kit, place: Placed) =>
  placed(
    path(
      "M-2.6 12Q-3.4 0 -2.4 -9H2.4Q3.4 0 2.6 12Q0 14.6 -2.6 12Z",
      k.linear(
        "haft",
        [-3, 0, 3, 0],
        [
          [0, "#e9b878"],
          [0.5, "#b0713a"],
          [1, "#6e3f1c"],
        ],
      ),
      ' stroke-width="1.7"',
    ) +
      path("M-3 -7H3V-12H-3Z", "#7d8792", ' stroke-width="1.6"') +
      k.form(
        "M-2.4 -12C-3 -26 6 -43 24 -44Q34 -43.6 40 -36Q30 -38.4 22 -36C10 -33 4.6 -22 3 -12Z",
        k.linear(
          "liem",
          [0, -44, 24, -14],
          [
            [0, "#ffffff"],
            [0.45, "#b9cad6"],
            [1, "#5f7484"],
          ],
        ),
        line("M4.4 -14C6 -23 12 -32 22 -34.4Q30 -36.8 38 -35.4", "#ffffff", 2) +
          // Its teeth.
          line(
            "M4.6 -17l2.4 .8M6.4 -22l2.4 1M9.4 -26.6l2 1.6M13.6 -30.4l1.4 2M18.6 -33.2l1 2.2M24 -34.8l.6 2.2M29.6 -36l.4 2",
            "#4e6170",
            1,
          ),
      ),
    place,
  );

/** One ear of rice: a bent stalk, its grains hanging heavy from it. */
const ear = (points: readonly Pt[], i: number) => {
  const [root, bend, end] = points;
  const grains = [0.42, 0.56, 0.7, 0.84, 1].flatMap((t) => {
    const u = 1 - t,
      x = u * u * root[0] + 2 * u * t * bend[0] + t * t * end[0],
      y = u * u * root[1] + 2 * u * t * bend[1] + t * t * end[1];
    const side = Math.sign(end[0] - root[0]) || 1;
    return [
      [x - 1.6, y + 1, 14 * side],
      [x + 2, y + 2.4, -22 * side],
    ];
  });
  const grain = ([x, y, turn]: number[]) =>
    group(
      path(
        "M0 -1.6Q2.5 1.4 0 6Q-2.5 1.4 0 -1.6Z",
        "#ffd24a",
        ' stroke="#8a5a14" stroke-width="1"',
      ),
      `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn})`,
    );
  const stalk = `M${root.join(" ")}Q${bend.join(" ")} ${end.join(" ")}`;
  return (
    line(stalk, "#7a5a18", 2.6) +
    line(stalk, "#d9b84a", 1.2) +
    (i % 2
      ? grains.map(grain).join("")
      : lit(grains.map(grain).join(""), "#ffe08a", "twinkle"))
  );
};
const EARS: readonly (readonly Pt[])[] = [
  [
    [-5, -4],
    [-13, -32],
    [-29, -21],
  ],
  [
    [5, -4],
    [13, -32],
    [29, -21],
  ],
  [
    [-3, -4],
    [-7, -42],
    [-20, -33],
  ],
  [
    [3, -4],
    [7, -42],
    [20, -33],
  ],
  [
    [0, -4],
    [-1, -46],
    [6, -42],
  ],
];
/** The sheaf (bó lúa), tied at the origin with a twist of its own straw. */
export const sheaf = (k: Kit, place: Placed) =>
  placed(
    EARS.map(ear).join("") +
      k.form(
        "M-5 0Q-12 -9 -11 -19Q0 -24 11 -19Q12 -9 5 0Q8 9 12 19L6 17L2 21L-3 17.4L-8 20L-12 17Q-8 9 -5 0Z",
        k.linear(
          "straw",
          [-12, 0, 12, 0],
          [
            [0, "#fff0a0"],
            [0.45, "#e2ba48"],
            [1, "#94691c"],
          ],
        ),
        line(
          "M-3 0Q-7 -9 -6.6 -20M0 0V-21M3 0Q7 -9 6.6 -20M-3 1Q-5 9 -7.6 18M0 1V18M3 1Q5 9 7.6 17",
          "#94691c",
          1.1,
          0.8,
        ) + flat("M-8 1.4H8V6H-8Z", "#6e4a12", 0.3),
      ) +
      path(
        "M-6.4 -3Q0 -.4 6.4 -3L6.8 2.4Q0 5 -6.8 2.4Z",
        "#c98f35",
        ' stroke-width="1.6"',
      ) +
      line(
        smooth(
          [
            [5, 0],
            [10, -3],
            [13, 1],
          ],
          false,
        ),
        "#a8782a",
        2,
      ),
    place,
  );
