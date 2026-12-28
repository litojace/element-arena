import {
  dot,
  flat,
  group,
  line,
  mirrored,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { garment, SHIRT } from "../garment";
import {
  AQUA,
  INK,
  ORANGE,
  painted,
  PINK,
  TEAL,
  WHITE,
  WOOD,
  YELLOW,
} from "./paint";

/** A sun with a dotted heart, the middle of the breastplate. */
const sun =
  Array.from({ length: 12 }, (_, i) =>
    group(
      flat("M-2.4 -7L0 -13L2.4 -7Z", i % 2 ? ORANGE : YELLOW),
      `rotate(${i * 30})`,
    ),
  ).join("") +
  dot(0, 0, 8.2, 8.2, INK) +
  dot(0, 0, 7, 7, PINK) +
  Array.from({ length: 8 }, (_, i) =>
    group(dot(0, -4.8, 1.1, 1.1, WHITE), `rotate(${i * 45})`),
  ).join("") +
  dot(0, 0, 2.8, 2.8, YELLOW) +
  dot(0, 0, 1.2, 1.2, INK);
/** The breastplate: painted in rows from the neck to a toothed hem. */
export const breastplate = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: SHIRT,
    cloth: WOOD,
    ink: INK,
    folds: [],
    sewnOn: (_, on: Drape) =>
      painted(on, [
        [121, "line", AQUA, 2.4],
        [125, "dots", YELLOW, 1.3, 13],
        [143.6, "dots", WHITE, 1.1, 17],
        [147, "line", PINK, 3],
        [147, "dots", YELLOW, 0.9, 19],
        [149, "teeth", AQUA, 5, 13],
        [156, "line", INK, 5.6],
        [156, "line", YELLOW, 3.4],
        [156, "dots", PINK, 1.1, 15],
      ]) +
      sewn(sun, on.spot(dir === "left" ? -0.56 : 0, 133), 0.84) +
      (dir === "left" ? [0.1, 0.56] : [-0.66, 0.66])
        .map((u) =>
          sewn(
            flat("M0 -7Q6 0 0 6Q-6 0 0 -7Z", TEAL.base) +
              flat("M0 -4Q3 0 0 3.4Q-3 0 0 -4Z", YELLOW) +
              dot(0, 0.4, 1.1, 1.1, INK),
            on.spot(u, 134),
          ),
        )
        .join(""),
  });

/** One carved wing, on the viewer's right: three long feathers under a dotted arm. */
const FEATHERS = [
  [
    "M124 134Q138 144 150 143Q157 141 153 135Q140 128 126 126Z",
    PINK,
    "#a31c66",
  ],
  [
    "M124 131Q142 136 160 129Q167 125 161 120Q144 118 126 123Z",
    YELLOW,
    "#c0720c",
  ],
  [
    "M123 128Q142 122 163 111Q169 105 161 103Q142 106 124 119Z",
    AQUA,
    "#0a6a72",
  ],
] as const;
const wing = (k: Kit) =>
  FEATHERS.map(([d, color, deep], i) =>
    k.form(
      d,
      k.linear(
        `feather${i}`,
        [124, 124, 164, 124],
        [
          [0, deep],
          [0.45, color],
          [1, color],
        ],
      ),
      [
        [
          [140, 138],
          [146, 139.6],
          [134, 135],
        ],
        [
          [143, 127],
          [150, 125.6],
          [157, 123.4],
        ],
        [
          [143, 114],
          [151, 110.6],
          [158, 107],
        ],
      ][i]
        .map(([x, y]) => dot(x, y, 1.6, 1.6, i === 1 ? INK : WHITE))
        .join(""),
      { extra: ' stroke-width="1.9"' },
    ),
  ).join("") +
  path(
    "M118 122Q124 114 133 114Q139 117 136 124Q132 134 122 134Z",
    clothFill(k, "root", WOOD, [118, 116, 136, 132]),
  ) +
  dot(127, 119, 1.3, 1.3, YELLOW) +
  dot(130.6, 122.6, 1.3, 1.3, YELLOW) +
  dot(126, 125.4, 1.3, 1.3, YELLOW);
export const wings = (k: Kit, dir: RedesignView) =>
  dir === "left"
    ? group(wing(k), "translate(-2 4)")
    : wing(k) + mirrored(wing(k));

/** A paintbrush as long as the painter's arm, its hair still wet. */
export const brush = (k: Kit, long: number) => {
  const top = -long;
  return (
    line(`M0 0V${top + 14}`, INK, 6.6) +
    line(`M0 0V${top + 14}`, TEAL.base, 4.4) +
    line(`M-1 -2V${top + 16}`, TEAL.light, 1.2) +
    [-14, -30, -46, -62]
      .map((y) => line(`M-2.2 ${y}H2.2`, YELLOW, 3))
      .join("") +
    path(`M-4.4 ${top + 16}H4.4L5 ${top + 4}H-5Z`, "#d8dde8") +
    line(`M-4 ${top + 12}H4`, "#7a8196", 1.2) +
    k.form(
      `M-5 ${top + 5}H5Q8 ${top - 4} 3 ${top - 12}Q1 ${top - 16} 1.6 ${top - 21}Q-6 ${top - 15} -7 ${top - 6}Q-7 ${top} -5 ${top + 5}Z`,
      "#8a5a34",
      flat(
        `M-12 ${top - 26}H12V${top - 5}Q4 ${top - 1} 0 ${top - 5}Q-4 ${top - 9} -12 ${top - 4}Z`,
        PINK,
      ) + line(`M-3 ${top - 6}Q-3 ${top - 12} 0 ${top - 16}`, "#ffd0e6", 1.5),
    )
  );
};
