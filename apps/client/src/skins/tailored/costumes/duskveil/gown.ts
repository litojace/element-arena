import {
  dot,
  flat,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { bodice } from "../../bodice";
import { drape, type Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import { fading, fold, headShade, seam } from "../../folds";
import type { Kit } from "../../types";
import { GAUZE, GOLD, INK, SHADE, WHITE } from "./cloth";
import { figured, showsThrough } from "./gauze";

/**
 * The áo the of a man of the north: a five-panel gown of black gauze over a
 * white tunic. A low stand collar, a front that crosses to the wearer's right
 * and closes there with five buttons, slits at both sides. The white shows
 * through it, down the slits and past its hem; under both come the wraith's
 * own tatters.
 */
const span = (left: number, right: number) => [left, 122, right, 146] as const;
interface Cut {
  /** The gauze, and the longer tunic under it. */
  gown: string;
  tunic: string;
  on: Drape;
}
const FRONT: Cut = {
  gown: "M84 106Q77 112 74 121Q69 132 66.4 141Q63.6 148.6 60.6 155.4Q79 160.4 100 160.4Q121 160.4 139.4 155.4Q136.4 148.6 133.6 141Q131 132 126 121Q123 112 116 106Z",
  tunic:
    "M84 106Q77 112 74 121Q69 132 66.4 141Q62 153 57.4 163.4Q78 169 100 169Q122 169 142.6 163.4Q138 153 133.6 141Q131 132 126 121Q123 112 116 106Z",
  on: drape([
    [108, 80, 120, 4],
    [121, 74, 126, 5],
    [141, 66.4, 133.6, 5.6],
    [155.4, 60.6, 139.4, 5],
  ]),
};
const SIDE: Cut = {
  gown: "M86 104Q81.4 112 79 121Q75.4 133 74 142Q72.6 149 71.5 155.8Q88 160.8 104 159.8Q122 158.8 137 154.2Q132.6 144.6 127 133Q121 121 117.4 112L114 104Z",
  tunic:
    "M86 104Q81.4 112 79 121Q75.4 133 74 142Q71.6 154 69.6 164Q88 169.4 104 168.6Q124 167.6 141.4 162Q134 146 127 133Q121 121 117.4 112L114 104Z",
  on: drape([
    [108, 83, 116, 3],
    [121, 79, 121.6, 4],
    [142, 74, 131.6, 5],
    [155.8, 71.5, 137, 4.6],
  ]),
};
const folds = (k: Kit, cloth: Fabric, side: boolean) => {
  const runs: readonly (readonly [readonly Pt[], number, number])[] = side
    ? [
        [
          [
            [88, 134],
            [86, 148],
            [85, 166],
          ],
          6,
          0.6,
        ],
        [
          [
            [112, 128],
            [118, 146],
            [123, 166],
          ],
          7,
          0.7,
        ],
      ]
    : [
        [
          [
            [80, 134],
            [77, 148],
            [74, 166],
          ],
          6,
          0.65,
        ],
        [
          [
            [92, 144],
            [91, 154],
            [90, 168],
          ],
          -4,
          0.45,
        ],
        [
          [
            [120, 132],
            [123, 148],
            [126, 166],
          ],
          7,
          0.7,
        ],
      ];
  return runs
    .map(([points, width, depth], i) =>
      fold(k, `${cloth === WHITE ? "w" : "g"}${i}`, points, width, cloth, {
        depth,
      }),
    )
    .join("");
};
const tunic = (k: Kit, { tunic: cut }: Cut, side: boolean) =>
  k.form(
    cut,
    clothFill(k, "tunic", WHITE, span(66, 134)),
    folds(k, WHITE, side),
  );
/** How far down the rows of flowers lie. */
const FLOWERS = [132, 138.6, 145.2, 151];
/**
 * Light along both sides, inside the ink: on a dark court black cloth is lost
 * without it.
 */
const rims = (on: Drape) =>
  line(smooth(on.down(-0.9, 128, 155), false), GAUZE.light, 1.7, 0.95) +
  line(smooth(on.down(0.9, 128, 155), false), GAUZE.light, 1.4, 0.8);
/** A gauze edge: its turned hem, twice as dark, and the light on its fold. */
const edge = (d: string) =>
  line(d, GAUZE.deep, 5) + line(d, GAUZE.light, 1, 0.8);
/**
 * The low collar, and from in front the white one standing a little past it.
 * In profile the hood lifts off the neck, so there it reaches higher.
 */
const collar = (k: Kit, side: boolean) => {
  const [l, r, top] = side ? [84, 114, 98] : [85, 115, 113],
    mid = (l + r) / 2,
    lip = `M${l} ${top}Q${mid} ${top + 9} ${r} ${top}`;
  return k.form(
    `${lip}L${r + 1.6} 121Q${mid} 131 ${l - 1.6} 121Z`,
    clothFill(k, "collar", GAUZE, [l, 114, r, 122]),
    side ? "" : line(lip, WHITE.deep, 8) + line(lip, WHITE.base, 6.6),
  );
};
const button = ([x, y]: Pt) =>
  dot(x + 0.5, y + 0.9, 2.4, 2.4, GAUZE.deep, 0.8) +
  dot(x, y, 2.3, 2.3, INK) +
  dot(x, y, 1.7, 1.7, GOLD) +
  dot(x - 0.5, y - 0.6, 0.7, 0.7, "#ffffff", 0.95);
/** From the collar's foot out to the armpit, then down the side. */
const CLOSING: readonly Pt[] = [
  [100, 127.6],
  [92, 133],
  [80.6, 137.6],
  [71.6, 142],
];
/** One at the collar's foot, one on the crossing, three down the side. */
const BUTTONS: Record<"front" | "side", readonly Pt[]> = {
  front: [
    [100, 128],
    [86.6, 135.4],
    [72.6, 141.4],
    [69, 149],
    [64.4, 154.6],
  ],
  side: [
    [84, 126],
    [80.6, 134],
  ],
};
const placket = () =>
  seam(CLOSING, GAUZE, 1.6) +
  line(smooth(CLOSING, false), GAUZE.light, 0.7, 0.6);

const front = (k: Kit) => {
  const { gown, on } = FRONT;
  return (
    tunic(k, FRONT, false) +
    bodice(
      k,
      gown,
      clothFill(k, "gown", GAUZE, span(68, 132)),
      showsThrough(gown) + folds(k, GAUZE, false),
      {
        fabric: GAUZE,
        ink: INK,
        shade: SHADE,
        sewnOn:
          figured(on, FLOWERS) +
          fading(k, "far", on.down(0.99, 122, 160), 12, GAUZE.deep, 0.6, true) +
          placket() +
          rims(on) +
          edge(on.level(154.8)),
      },
    ) +
    collar(k, false) +
    BUTTONS.front.map(button).join("")
  );
};
const profile = (k: Kit) => {
  const { gown, on } = SIDE;
  return (
    tunic(k, SIDE, true) +
    k.form(
      gown,
      clothFill(k, "gown", GAUZE, span(72, 132)),
      showsThrough(gown) +
        folds(k, GAUZE, true) +
        figured(on, FLOWERS) +
        fading(k, "far", on.down(0.99, 122, 160), 11, GAUZE.deep, 0.6, true) +
        rims(on) +
        edge(on.level(154.6)) +
        // The slit, the white between its two edges.
        flat(
          "M103.6 144Q100.6 156 99.4 170H110.6Q108 156 105 144Z",
          WHITE.base,
        ) +
        flat(
          "M105 146Q106.6 158 107.4 170H110.6Q108 156 105 144Z",
          WHITE.deep,
          0.6,
        ) +
        line(
          "M103.6 144Q100.6 156 99.4 170M105 144Q108 156 110.6 170",
          INK,
          1.6,
        ) +
        headShade(k, GAUZE, SHADE),
    ) +
    collar(k, true) +
    BUTTONS.side.map(button).join("")
  );
};
const back = (k: Kit) => {
  const { gown, on } = FRONT;
  return (
    tunic(k, FRONT, false) +
    bodice(
      k,
      gown,
      clothFill(k, "gown", GAUZE, span(68, 132)),
      showsThrough(gown) + folds(k, GAUZE, false),
      {
        fabric: GAUZE,
        ink: INK,
        shade: SHADE,
        sewnOn:
          figured(on, FLOWERS) +
          fading(k, "far", on.down(0.99, 122, 160), 12, GAUZE.deep, 0.6, true) +
          // Its two back panels are joined down the middle.
          seam(on.down(0, 114, 158), GAUZE, 1.4) +
          rims(on) +
          edge(on.level(154.8)),
      },
    ) +
    collar(k, false)
  );
};
export const gown: Record<RedesignView, (k: Kit) => string> = {
  down: front,
  left: profile,
  up: back,
};
