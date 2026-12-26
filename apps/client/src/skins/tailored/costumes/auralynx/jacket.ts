import {
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { bodice } from "../../bodice";
import { drape, type Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import { fading, fold, headShade, seam, stitches } from "../../folds";
import type { Kit } from "../../types";
import { BAND, BLUE, INK, PIPING, SHADE, THREAD } from "./cloth";
import { hemClouds } from "./clouds";

/**
 * The practice jacket (võ phục): no buttons, the front on the wearer's left
 * laid over the other and tied in by a belt (belt.ts), an open neck edged with
 * a band sewn through in rows, slit at both hips.
 */
const CUT: Record<"front" | "side", string> = {
  front:
    "M86 108Q79 112 74.6 120.6Q70.6 132 71 146Q69 155 65.6 164Q82 169.4 100 169.4Q118 169.4 134.4 164Q131 155 129 146Q129.4 132 125.4 120.6Q121 112 114 108Z",
  side: "M90 108Q81 112 77 121.6Q73.4 134 74 146Q71.8 155 68.4 164Q84 169.6 101 169.6Q118 169.4 133.6 163.6Q130 155 128 146Q128 130 122.6 120.6Q118.6 112 112 108Z",
};
const ROUND: Record<"front" | "side", Drape> = {
  front: drape([
    [112, 80, 120, 4],
    [122, 74, 126, 5],
    [146, 71, 129, 6],
    [164, 65.6, 134.4, 5.4],
  ]),
  side: drape([
    [112, 82, 117, 4],
    [122, 77, 123.2, 5],
    [146, 74, 128, 6],
    [164, 68.4, 133.6, 5.8],
  ]),
};
/** The hip slits: how far up they open, and where they are. */
const SLIT_TOP = 154;

type Folds = readonly (readonly [readonly Pt[], number, number])[];
/** Pulled in by the belt: short folds out of it, above and below. */
const FOLDS: Record<RedesignView, Folds> = {
  down: [
    [
      [
        [121, 126],
        [117, 136],
        [116, 145],
      ],
      8,
      0.6,
    ],
    [
      [
        [86, 152],
        [83, 160],
        [80, 171],
      ],
      6,
      0.6,
    ],
    [
      [
        [115, 152],
        [118, 160],
        [122, 171],
      ],
      6,
      0.6,
    ],
  ],
  left: [
    [
      [
        [112, 128],
        [112, 137],
        [115, 145],
      ],
      8,
      0.55,
    ],
    [
      [
        [90, 152],
        [88, 160],
        [86, 171],
      ],
      6,
      0.55,
    ],
    [
      [
        [112, 152],
        [114, 160],
        [118, 171],
      ],
      6,
      0.55,
    ],
  ],
  up: [
    [
      [
        [83, 126],
        [86, 136],
        [84, 145],
      ],
      7,
      0.6,
    ],
    [
      [
        [117, 126],
        [113, 136],
        [115, 145],
      ],
      8,
      0.65,
    ],
    [
      [
        [88, 152],
        [85, 160],
        [83, 171],
      ],
      6,
      0.55,
    ],
    [
      [
        [112, 152],
        [115, 160],
        [118, 171],
      ],
      6,
      0.6,
    ],
  ],
};

/** A stitched band along a line down the cloth, `wide` across. */
const band = (k: Kit, name: string, run: readonly Pt[], wide: number) => {
  const beside = (by: number) =>
    run.map(([x, y], i): Pt => {
      const [ax, ay] = run[Math.max(0, i - 1)],
        [bx, by2] = run[Math.min(run.length - 1, i + 1)],
        long = Math.hypot(bx - ax, by2 - ay) || 1;
      return [
        +(x - ((by2 - ay) / long) * by).toFixed(1),
        +(y + ((bx - ax) / long) * by).toFixed(1),
      ];
    });
  const [a, b] = [beside(-wide / 2), beside(wide / 2)],
    edge = `${smooth(a, false)}${smooth([...b].reverse(), false).replace("M", "L")}Z`;
  return (
    // The shade it throws on the front below it.
    line(smooth(beside(wide / 2 + 0.8), false), BLUE.deep, 2.6, 0.5) +
    path(
      edge,
      clothFill(k, name, BAND, [84, 118, 116, 140]),
      ` stroke="${BLUE.deep}" stroke-width="1.5"`,
    ) +
    [-0.5, 0.5]
      .map((at) => line(smooth(beside(wide * at), false), PIPING, 0.9))
      .join("") +
    [-0.2, 0.2]
      .map((at) => stitches(smooth(beside(wide * at), false), THREAD, 0.7, 1.8))
      .join("")
  );
};
/** The two fronts from the front: the under one shows only at the neck. */
const UNDER_FRONT: readonly Pt[] = [
  [84.6, 112],
  [91, 122],
  [99.4, 131],
];
const OVER_FRONT: readonly Pt[] = [
  [115.4, 112],
  [108, 123],
  [96, 135],
  [80.4, 146],
];
/** In profile it runs from the neck to the far hip. */
const OVER_SIDE: readonly Pt[] = [
  [101, 112],
  [94, 124],
  [86, 136],
  [77, 146],
];
const NECK: Record<"down" | "left", string> = {
  down: "M86 106H114L98 131Z",
  left: "M80 106H100L82 133L76 124Z",
};
const crossing = (k: Kit, dir: "down" | "left") => {
  // Its own white chest in the open neck.
  const chest = flat(NECK[dir], "#e9ecf5") + flat(NECK[dir], INK, 0.16);
  return dir === "down"
    ? chest +
        band(k, "underband", UNDER_FRONT, 6.4) +
        band(k, "overband", OVER_FRONT, 6.8)
    : chest + band(k, "overband", OVER_SIDE, 6.6);
};

/** A slit at the hip: the cloth open over its dark inside. */
const slit = (on: Drape, u: number) => {
  const run = on.down(u, SLIT_TOP, 167),
    [[x, y]] = run,
    [fx, fy] = run[run.length - 1],
    lean = u < 0 ? -1 : 1;
  return flat(
    `M${x} ${y}L${fx + lean * 2.6} ${fy + 4}L${fx - lean * 1.4} ${fy + 4}Z`,
    BLUE.deep,
  );
};
/** The hem turned up and sewn twice, the way work clothes are. */
const hemRows = (on: Drape, foot: number) =>
  line(on.level(foot - 4.2), BLUE.deep, 1, 0.55) +
  [foot - 3.2, foot - 1.6]
    .map((v) => stitches(on.level(v), THREAD, 0.7, 1.8))
    .join("");
/** Twill: fine slanting ribs, seen only near by. */
const twill = (on: Drape, { deep }: Fabric) =>
  Array.from({ length: 13 }, (_, i) => {
    const u = -0.84 + i * 0.14;
    return line(smooth(on.down(u, 148, 166, 3), false), deep, 0.5, 0.16);
  }).join("");

export const jacket = (k: Kit, dir: RedesignView) => {
  const view = dir === "left" ? "side" : "front",
    cut = CUT[view],
    on = ROUND[view];
  const fill = clothFill(k, "jacket", BLUE, [72, 122, 131, 146]);
  const folds =
    twill(on, BLUE) +
    FOLDS[dir]
      .map(([points, width, depth], i) =>
        fold(k, `f${i}`, points, width, BLUE, { depth }),
      )
      .join("") +
    fading(k, "far", on.down(0.99, 114, 167), 12, BLUE.deep, 0.55, true);
  const sewnOn =
    hemClouds(on) +
    hemRows(on, 164) +
    slit(on, dir === "left" ? 0.22 : -0.8) +
    (dir === "left" ? "" : slit(on, 0.8)) +
    (dir === "up"
      ? // The yoke across the shoulders, and the band round the neck.
        seam(on.along(125, -0.96, 0.96), BLUE, 1.2) +
        stitches(on.level(126.8, -0.96, 0.96), THREAD, 0.7, 1.8)
      : crossing(k, dir));
  return view === "side"
    ? k.form(cut, fill, folds + sewnOn + headShade(k, BLUE, SHADE))
    : bodice(k, cut, fill, folds, {
        fabric: BLUE,
        ink: INK,
        sewnOn,
        shade: SHADE,
      });
};
