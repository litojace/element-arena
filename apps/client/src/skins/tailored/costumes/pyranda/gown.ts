import {
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import { fading, fold, headShade, hem, seam } from "../../folds";
import type { Kit } from "../../types";
import { BROWN, CREAM, GOWN_SPAN, PEACH, SASH, SHADE } from "./cloth";

/**
 * The áo tứ thân, the four-panel gown of the women of the northern delta: two
 * panels sewn together down the back, two loose in front that are tied over
 * the belly, open over a bodice (yếm), a long brown skirt and a soft sash.
 */
type View = "front" | "side";
/** The skirt, full to the ground. */
const SKIRT: Record<View, string> = {
  front:
    "M78 142H122Q129 156 131.4 169Q116 173.4 100 173.4Q84 173.4 68.6 169Q71 156 78 142Z",
  side: "M78 142H122Q129.6 156 131.6 168.6Q117 173.4 101 173.4Q85 173.4 70 169Q72.4 156 78 142Z",
};
/** The two back panels, longer than the front ones, past the skirt's sides. */
const BACK_PANELS: Record<RedesignView, string> = {
  down: "M74 136Q69 150 63.4 163.4Q82 168.6 100 168.6Q118 168.6 136.6 163.4Q131 150 126 136Z",
  left: "M100 136H128Q132.6 150 138.4 163Q123 169 104 168Q100 152 100 136Z",
  up: "M88 106Q78 112 74.4 121Q71 133 71.6 145Q68.4 155 64 164Q82 169.6 100 169.6Q118 169.6 136 164Q131.6 155 128.4 145Q129 133 125.6 121Q122 112 112 106Z",
};
/** The gown above the waist: open down the front, drawn in to the knot. */
const BODICE: Record<View, string> = {
  front:
    "M85 107Q78 112 74.6 121Q71.4 132 71.8 143Q71.4 148 70.4 152Q84 157.6 100 155.4Q116 157.6 129.6 152Q128.6 148 128.2 143Q128.6 132 125.4 121Q122 112 115 107L100 152Z",
  side: "M97 107Q86 128 77.6 151Q88 156 101 156Q117 156 130 151.6Q128.8 148 128.4 143Q128 130 122.6 120.6Q118.6 112 113 107Z",
};
const YEM: Record<View, string> = {
  front: "M82 104H118L101 154H99Z",
  side: "M82 106H100Q88 130 79 151L74.6 146Q72.4 132 77 121Q79 111 82 106Z",
};
type Folds = readonly (readonly [readonly Pt[], number, number])[];
const drawnFolds = (k: Kit, name: string, folds: Folds, cloth: Fabric) =>
  folds
    .map(([points, width, depth], i) =>
      fold(k, `${name}${i}`, points, width, cloth, { depth }),
    )
    .join("");
/** Drawn in to the knot from the shoulders and the sides. */
const GATHERS: Record<View, Folds> = {
  front: [
    [
      [
        [78, 130],
        [84, 143],
        [97, 151],
      ],
      6,
      0.55,
    ],
    [
      [
        [122, 130],
        [116, 143],
        [103, 151],
      ],
      7,
      0.65,
    ],
  ],
  side: [
    [
      [
        [118, 128],
        [106, 142],
        [84, 150],
      ],
      7,
      0.6,
    ],
  ],
};
const BACK_FOLDS: Folds = [
  [
    [
      [82, 134],
      [80, 152],
      [77, 171],
    ],
    7,
    0.55,
  ],
  [
    [
      [118, 134],
      [120, 152],
      [124, 171],
    ],
    8,
    0.65,
  ],
];
const SKIRT_FOLDS: Folds = [
  [
    [
      [88, 154],
      [86, 163],
      [84, 175],
    ],
    5,
    0.7,
  ],
  [
    [
      [112, 154],
      [114, 163],
      [117, 175],
    ],
    6,
    0.75,
  ],
];

const skirt = (k: Kit, view: View) =>
  k.form(
    SKIRT[view],
    clothFill(k, "skirt", BROWN, [70, 158, 131, 166]),
    drawnFolds(k, "skirt", SKIRT_FOLDS, BROWN) +
      line(
        view === "front"
          ? "M68.8 166Q84 170.4 100 170.4Q116 170.4 131.2 166"
          : "M70 166Q85 170.4 101 170.4Q117 170.4 131.6 165.6",
        BROWN.light,
        1.2,
        0.55,
      ),
  );
/** The peach bodice in the open front, its neck cord just showing. */
const yem = (k: Kit, view: View) =>
  path(
    YEM[view],
    clothFill(
      k,
      "yem",
      PEACH,
      view === "front" ? [86, 118, 114, 128] : [74, 122, 96, 128],
    ),
    ' stroke="none"',
  ) +
  (view === "front"
    ? line("M88.6 119.6Q100 127.4 111.4 119.6", PEACH.deep, 2.2, 0.6) +
      line("M88.6 118.6Q100 126.4 111.4 118.6", PEACH.light, 1.4)
    : line("M79.6 121Q86 126 92 120.4", PEACH.deep, 2, 0.55));

/** The turned edge of each open front. */
const LAPELS: Record<View, readonly (readonly Pt[])[]> = {
  front: [
    [
      [85, 107],
      [90.6, 127],
      [100, 152],
    ],
    [
      [115, 107],
      [109.4, 127],
      [100, 152],
    ],
  ],
  side: [
    [
      [97, 107],
      [86.4, 129],
      [77.6, 151],
    ],
  ],
};
const bodice = (k: Kit, view: View) => {
  const d = BODICE[view];
  return k.form(
    d,
    clothFill(k, "gown", CREAM, GOWN_SPAN),
    drawnFolds(k, "gather", GATHERS[view], CREAM) +
      fading(
        k,
        "far",
        [
          [128, 114],
          [128.4, 134],
          [130, 154],
        ],
        -11,
        CREAM.deep,
        0.55,
        true,
      ) +
      LAPELS[view]
        .map((run) =>
          hem(smooth(run, false), CREAM, CREAM.base, CREAM.light, 2.4),
        )
        .join("") +
      headShade(k, CREAM, SHADE),
  );
};

/** One of the two front panels past the knot, hanging free. */
const end = (
  k: Kit,
  name: string,
  run: readonly Pt[],
  wide: number,
  cloth: Fabric,
) => {
  const left = run.map(([x, y], i): Pt => [
      x - (wide * (0.5 + i * 0.25)) / 2,
      y,
    ]),
    right = run.map(([x, y], i): Pt => [x + (wide * (0.5 + i * 0.25)) / 2, y]);
  const [fx, fy] = run[run.length - 1],
    half = wide / 2;
  return k.form(
    `${smooth(left, false)}Q${fx} ${fy + 1.8} ${right[right.length - 1].join(" ")}${smooth([...right].reverse(), false).replace(/^M\S+ \S+?(?=C)/, "")}Z`,
    clothFill(k, name, cloth, [fx - half, fy - 6, fx + half, fy - 4]),
    fold(k, `${name}f`, run, wide * 0.4, cloth, { depth: 0.6, crease: 1 }) +
      line(
        `M${fx - half - 2} ${fy - 2.2}Q${fx} ${fy - 0.4} ${fx + half + 2} ${fy - 2.2}`,
        cloth.deep,
        0.9,
        0.7,
      ),
  );
};
const knot = (k: Kit, [x, y]: Pt, size: number) =>
  `<g transform="translate(${x} ${y}) scale(${size})">` +
  path(
    "M-7 -2.6Q-3.6 -5.6 0 -4.4Q3.6 -5.6 7 -2.6Q8.4 0.6 6 3.4Q3 5.6 0 4.4Q-3 5.6 -6 3.4Q-8.4 0.6 -7 -2.6Z",
    clothFill(k, "knot", CREAM, [-7, -5, 7, 5]),
    ' stroke-width="1.8"',
  ) +
  line("M-2.4 -4.2Q-0.4 0 -2.6 4M2.8 -4.2Q1 0 2.6 4", CREAM.deep, 1.1, 0.9) +
  "</g>";
interface Tied {
  at: Pt;
  size: number;
  gown: readonly (readonly Pt[])[];
  sash: readonly (readonly Pt[])[];
}
const TIED: Record<View, Tied> = {
  front: {
    // Under the chestnut in its paws.
    at: [100, 158.4],
    size: 1,
    gown: [
      [
        [97, 160],
        [94, 165],
        [92, 171.4],
      ],
      [
        [103, 160],
        [106.4, 165],
        [108.6, 171.4],
      ],
    ],
    sash: [
      [
        [92, 157],
        [85.6, 163],
        [82, 170.6],
      ],
      [
        [108, 157],
        [114.6, 163],
        [118.6, 170.6],
      ],
    ],
  },
  side: {
    at: [80.4, 153],
    size: 0.9,
    gown: [
      [
        [78, 155],
        [75, 161],
        [73, 167.4],
      ],
      [
        [83, 155],
        [84.6, 161],
        [85.6, 168],
      ],
    ],
    sash: [
      [
        [88, 153],
        [93, 160],
        [95.4, 167.8],
      ],
    ],
  },
};
const tie = (k: Kit, view: View) => {
  const { at, size, gown, sash } = TIED[view];
  return (
    sash.map((run, i) => end(k, `sash${i}`, run, 7, SASH)).join("") +
    gown.map((run, i) => end(k, `end${i}`, run, 9, CREAM)).join("") +
    knot(k, at, size)
  );
};
/** The sash round the waist, showing below the gown's drawn-in fronts. */
const waist = (k: Kit, view: View) => {
  const [l, r] = view === "front" ? [70.6, 129.4] : [76, 130];
  return k.form(
    `M${l} 149Q100 158 ${r} 149L${r + 1.2} 155.6Q100 164 ${l - 1.2} 155.6Z`,
    clothFill(k, "waist", SASH, [l, 150, r, 156]),
    line(`M${l} 154Q100 162 ${r} 154`, SASH.deep, 1, 0.7),
  );
};
const backPanels = (k: Kit, dir: "down" | "left") =>
  k.form(
    BACK_PANELS[dir],
    clothFill(k, "back", CREAM, [66, 150, 136, 160]),
    flat("M40 120H160V180H40Z", CREAM.deep, 0.35) +
      (dir === "left"
        ? drawnFolds(
            k,
            "back",
            [
              [
                [
                  [118, 150],
                  [120, 160],
                  [123, 171],
                ],
                7,
                0.6,
              ],
            ],
            CREAM,
          )
        : ""),
  );
const worn = (k: Kit, dir: "down" | "left") => {
  const view = dir === "left" ? "side" : "front";
  return dir === "left"
    ? skirt(k, view) +
        backPanels(k, dir) +
        waist(k, view) +
        yem(k, view) +
        bodice(k, view) +
        tie(k, view)
    : backPanels(k, dir) +
        skirt(k, view) +
        waist(k, view) +
        yem(k, view) +
        bodice(k, view) +
        tie(k, view);
};
const behind = (k: Kit) =>
  skirt(k, "front") +
  k.form(
    BACK_PANELS.up,
    clothFill(k, "gown", CREAM, [70, 124, 130, 148]),
    drawnFolds(k, "panel", BACK_FOLDS, CREAM) +
      // The two back panels are sewn together down the middle.
      seam(
        [
          [100, 108],
          [100, 140],
          [100, 170],
        ],
        CREAM,
        1.4,
      ) +
      hem(
        "M64 163Q82 168.4 100 168.4Q118 168.4 136 163",
        CREAM,
        CREAM.base,
        CREAM.light,
        1.6,
      ) +
      headShade(k, CREAM, SHADE),
  );
export const gown: Record<RedesignView, (k: Kit) => string> = {
  down: (k) => worn(k, "down"),
  left: (k) => worn(k, "left"),
  up: behind,
};
