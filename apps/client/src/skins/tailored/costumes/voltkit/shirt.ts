import {
  dot,
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { bodice } from "../../bodice";
import { clothFill } from "../../fabric";
import { drape, sewn, type Drape } from "../../drape";
import { fading, fold, headShade, hem, seam, stitches } from "../../folds";
import { lit } from "../../glow";
import { type Kit } from "../../types";
import { BLUE, GOLD, LINING, GOLD_LIT, GOLD_DEEP, INK } from "./cloth";

/** The shirt buttoned (áo bà ba): its two front panels, its back, its slits. */
const FRONT =
  "M88 108Q79 112 75 120.6Q71.4 131 70.2 142Q69.4 152 66 160Q82 166.8 100 166.8Q118 166.8 134 160Q130.6 152 129.8 142Q128.6 131 125 120.6Q121 112 112 108Z";
const SIDE =
  "M90 108Q81 112 77.4 121.6Q74 132 73.4 143Q72.8 152 69.6 160.2Q84 167 100 167Q117 166.8 132.4 159.8Q129.4 152 128.8 142Q128 130 122.6 120.6Q118.6 112 112 108Z";
const FRONT_DRAPE = drape([
  [112, 80, 120, 4],
  [122, 74.6, 125.4, 5],
  [142, 70.2, 129.8, 6],
  [154, 68.8, 131.2, 6.6],
  [160, 66, 134, 6.8],
]);
const SIDE_DRAPE = drape([
  [112, 82, 117, 4],
  [122, 77.4, 123.2, 5],
  [142, 73.4, 128.8, 6],
  [154, 72, 130, 6.6],
  [160, 69.6, 132.4, 6.8],
]);

/** The back flap, seen past the front one through the slits at the hips. */
export const behindFlap = (k: Kit, side: boolean) =>
  k.form(
    side
      ? "M74 146Q71 156 65.4 162.6Q84 168.8 101 168.8Q119 168.6 136 162Q131 154 129 146Z"
      : "M71 145Q68.6 156 62.6 163Q82 169 100 169Q118 169 137.4 163Q131.4 156 129 145Z",
    clothFill(k, "lining", LINING, [64, 150, 136, 168]),
    "",
  );
/** A round gold button and the shade under it. */
const button = (x: number, y: number) =>
  dot(x + 0.7, y + 1, 2.5, 2.5, BLUE.deep, 0.7) +
  dot(x, y, 2.4, 2.4, GOLD_DEEP) +
  dot(x - 0.2, y - 0.3, 1.9, 1.9, GOLD) +
  dot(x - 0.7, y - 0.9, 0.8, 0.7, "#ffffff", 0.9);
/** A patch pocket low on a front panel; its mouth stands a little open. */
const pocket = (on: Drape, u0: number, u1: number, y: number) => {
  const top = on.along(y, u0, u1, 4),
    foot = on.along(y + 9.4, u0 + 0.02, u1 - 0.02, 4);
  const edge = `${smooth(top, false)}L${foot[3].map((v) => v.toFixed(1)).join(" ")}${smooth([...foot].reverse(), false).replace(/^M/, "L")}Z`;
  return (
    flat(edge, BLUE.deep, 0.3) +
    `<g transform="translate(-.5 -.8)">${path(edge, "#3c80c8", ` stroke="${BLUE.deep}" stroke-width="1.3"`)}</g>` +
    line(smooth(top, false), BLUE.deep, 2.6, 0.75) +
    line(on.level(y - 0.9, u0, u1), GOLD, 1.5)
  );
};
/** A band of gold stars and dots, woven round the hem; the stars twinkle. */
const starBand = (on: Drape, y: number, from = -0.86, to = 0.86, count = 9) =>
  Array.from({ length: count }, (_, i) => {
    const spot = on.spot(from + ((to - from) * i) / (count - 1), y);
    return sewn(
      i % 2
        ? dot(0, 0, 0.9, 0.9, GOLD)
        : lit(
            flat(
              "M0 -2.5L.7 -.8L2.4 -.7L1.1 .4L1.5 2.1L0 1.2L-1.5 2.1L-1.1 .4L-2.4 -.7L-.7 -.8Z",
              GOLD,
            ),
            GOLD_LIT,
            "twinkle",
          ),
      spot,
    );
  }).join("");

export const shirtFront = (k: Kit, side: boolean) => {
  const on = side ? SIDE_DRAPE : FRONT_DRAPE,
    shape = side ? SIDE : FRONT;
  // The panels meet down the middle of the chest, which profile turns away.
  const mid = side ? -0.5 : 0.02;
  const placket = on.down(mid, 112, 161);
  const folds: readonly (readonly [Pt[], number, number])[] = side
    ? [
        [
          [
            [112, 128],
            [113, 144],
            [119, 164],
          ],
          9,
          0.62,
        ],
        [
          [
            [84, 136],
            [82, 150],
            [79, 166],
          ],
          -6,
          0.5,
        ],
        [
          [
            [104, 146],
            [104, 156],
            [106, 168],
          ],
          6,
          0.45,
        ],
      ]
    : [
        [
          [
            [76, 126],
            [81, 141],
            [79, 166],
          ],
          7,
          0.66,
        ],
        [
          [
            [121, 124],
            [117, 143],
            [121, 166],
          ],
          9,
          0.7,
        ],
        [
          [
            [90, 148],
            [88, 157],
            [88, 168],
          ],
          -5,
          0.45,
        ],
        [
          [
            [110, 146],
            [110, 157],
            [111, 168],
          ],
          5,
          0.5,
        ],
      ];
  const fill = clothFill(
    k,
    "silk",
    BLUE,
    side ? [72, 122, 130, 146] : [70, 120, 130, 148],
  );
  const cloth =
    folds
      .map(([points, width, depth], i) =>
        fold(k, `f${i}`, points, width, BLUE, { depth }),
      )
      .join("") +
    fading(
      k,
      "far",
      side
        ? [
            [133, 114],
            [130, 142],
            [134, 166],
          ]
        : [
            [131, 114],
            [131, 142],
            [136, 166],
          ],
      -13,
      BLUE.deep,
      0.6,
      true,
    );
  const sewnOn =
    seam(placket, BLUE, 1.5) +
    pocket(on, side ? -0.42 : -0.76, side ? 0.02 : -0.24, 143) +
    (side ? "" : pocket(on, 0.26, 0.76, 143)) +
    hem(on.level(159.6), BLUE, "#24589c", BLUE.light, 2.4) +
    starBand(on, 153.4) +
    [121, 129.4, 137.8, 146.2]
      .map((v) => {
        const { x, y } = on.spot(mid + 0.035, v);
        return button(x, y);
      })
      .join("");
  return (
    behindFlap(k, side) +
    (side
      ? k.form(shape, fill, cloth + sewnOn + headShade(k, BLUE))
      : bodice(k, shape, fill, cloth, { fabric: BLUE, ink: INK, sewnOn }))
  );
};

/** Its back: gathers under a yoke, and the festival's moon in gold thread. */
const moonEmblem = (k: Kit) =>
  dot(0, 0, 10.6, 10.6, BLUE.deep, 0.55) +
  dot(
    0,
    0,
    9.6,
    9.6,
    k.radial(
      "moon",
      [-3, -4, 15],
      [
        [0, "#fff6cf"],
        [0.5, "#ffd76a"],
        [1, "#d8932c"],
      ],
    ),
  ) +
  // Cuội's banyan tree on the moon.
  line(
    "M1.2 6.4Q2.4 2 1 -1M1.2 1.4Q-1.4 0 -3 .8M1.6 0Q4 -2 5.4 -1.2",
    "#8a5a1c",
    1.5,
  ) +
  dot(-1.4, -3, 3.4, 2.3, "#8a5a1c", 0.85) +
  dot(3.4, -3.8, 3, 2.2, "#8a5a1c", 0.85) +
  dot(-4.6, -0.6, 2, 1.4, "#8a5a1c", 0.85) +
  `<circle r="9.6" fill="none" stroke="${GOLD_LIT}" stroke-width="1" stroke-dasharray="1.6 1.3"/>`;
export const shirtBack = (k: Kit, moon = true) => {
  const on = FRONT_DRAPE;
  return (
    behindFlap(k, false) +
    bodice(
      k,
      FRONT,
      clothFill(k, "silk", BLUE, [70, 120, 130, 148]),
      fold(
        k,
        "f0",
        [
          [80, 130],
          [84, 146],
          [80, 167],
        ],
        8,
        BLUE,
      ) +
        fold(
          k,
          "f1",
          [
            [119, 130],
            [115, 146],
            [119, 167],
          ],
          9,
          BLUE,
        ) +
        fold(
          k,
          "f2",
          [
            [93, 151],
            [91, 159],
            [91, 170],
          ],
          -5,
          BLUE,
          { depth: 0.5 },
        ) +
        fold(
          k,
          "f3",
          [
            [107, 151],
            [108, 159],
            [109, 170],
          ],
          5,
          BLUE,
          { depth: 0.5 },
        ) +
        fading(
          k,
          "far",
          [
            [131, 114],
            [131, 142],
            [136, 166],
          ],
          -13,
          BLUE.deep,
          0.6,
          true,
        ),
      {
        fabric: BLUE,
        ink: INK,
        sewnOn:
          seam(on.along(125, -0.96, 0.96), BLUE, 1.3) +
          stitches(on.level(127, -0.96, 0.96), GOLD, 0.9) +
          (moon ? sewn(moonEmblem(k), on.spot(0, 135.6), 1.05) : "") +
          hem(on.level(159.6), BLUE, "#24589c", BLUE.light, 2.4) +
          starBand(on, 153.4),
      },
    )
  );
};
