import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { bodice } from "../../bodice";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { buttons, placket, standCollar } from "../../five-panel";
import { fading, fold, headShade, seam } from "../../folds";
import { standingWater } from "../../props/standing-water";
import type { Kit } from "../../types";
import { GOLD, INK, LAKE, NAVY, SHADE, THREAD, WHITE } from "./cloth";

/**
 * The áo ngũ thân of a man of rank, in navy brocade: a low stand collar, five
 * gold buttons down the wearer's right, slits at both sides. The Lake of the
 * Returned Sword stands in striped water round its hem, waves curling on it.
 */
const span = (left: number, right: number) => [left, 122, right, 148] as const;
const CUT = {
  whole:
    "M84 106Q77 112 74 121Q70 132 69 142Q67 154 63.6 164.4Q82 169.8 100 169.8Q118 169.8 136.4 164.4Q133 154 131 142Q130 132 126 121Q123 112 116 106Z",
  side: "M86 106Q80 112 76.4 121.6Q72.8 132 72 142Q69.6 154 67 164.2Q84 169.8 101 169.8Q120 169.8 137.4 164Q134 154 131 142Q129.6 131 123 120.6Q119 112 113 106Z",
} as const;
const ROUND: Record<"front" | "side", Drape> = {
  front: drape([
    [108, 80, 120, 4],
    [121, 74, 126, 5],
    [142, 69, 131, 6],
    [164.4, 63.6, 136.4, 5.4],
  ]),
  side: drape([
    [108, 83, 116, 4],
    [121, 76.4, 123, 5],
    [142, 72, 131, 6],
    [164, 67, 137.4, 5.6],
  ]),
};
const FOLDS: readonly (readonly [readonly Pt[], number, number])[] = [
  [
    [
      [78, 138],
      [75, 152],
      [72, 170],
    ],
    7,
    0.65,
  ],
  [
    [
      [112, 146],
      [113.4, 157],
      [114, 171],
    ],
    5,
    0.45,
  ],
  [
    [
      [122, 133],
      [125, 151],
      [128, 170],
    ],
    7,
    0.7,
  ],
];
const folds = (k: Kit) =>
  FOLDS.map(([points, width, depth], i) =>
    fold(k, `gown${i}`, points, width, NAVY, { depth }),
  ).join("");
const HEM_TOP = 154.8;

/** The round character for long life, woven in gold: a turtle's own wish. */
const LONG_LIFE =
  "M-5 -3.4H5M-3.4 -6H3.4M0 -7.4V-3.4M-6.2 -.6H6.2M-4.4 2H4.4M0 -.6V7M-3.4 4.8H3.4M-6 1.6V4M6 1.6V4";
const medallion = (k: Kit) =>
  `<circle r="9.6" fill="${NAVY.deep}" opacity=".45"/>` +
  `<circle r="9" fill="none" stroke="${THREAD}" stroke-width="1.5"/>` +
  line(
    LONG_LIFE,
    k.linear(
      "gold",
      [-6, -7, 6, 7],
      [
        [0, GOLD.light],
        [1, GOLD.base],
      ],
    ),
    1.5,
  );
type Place = readonly [round: number, down: number, size: number];
const medallions = (k: Kit, on: Drape, places: readonly Place[]) =>
  places
    .map(([u, v, size]) => sewn(medallion(k), on.spot(u, v), size))
    .join("");

/** A wave that curls over, its crest to the left. */
const CURL =
  "M9 4Q7 -4 0 -4.6Q-6.4 -4.4 -6.6 .4Q-6 4 -2.4 3.4Q.2 2.4 -.8 .2Q-2 -1.2 -3.4 0";
const waves = (on: Drape, places: readonly number[]) =>
  places
    .map((u) =>
      sewn(
        flat("M9 5Q7 -4 0 -4.6Q-6.4 -4.4 -6.6 .4Q-6 4 -3 5Z", LAKE.stripes[0]) +
          line(CURL, NAVY.deep, 2.8) +
          line(CURL, LAKE.foam, 1.5),
        on.spot(u, HEM_TOP - 1.6),
        0.92,
      ),
    )
    .join("");
const lake = (k: Kit, on: Drape, curls: readonly number[]) =>
  standingWater(k, on, LAKE, HEM_TOP) + waves(on, curls);
/** Light along both sides, inside the ink, or a dark court swallows navy. */
const rims = (on: Drape) =>
  [-0.9, 0.9]
    .map((u) =>
      line(smooth(on.down(u, 126, HEM_TOP), false), NAVY.light, 1.4, 0.75),
    )
    .join("");
/** Five of them, the last three down the side, clear of the paw. */
const BUTTONS: readonly Pt[] = [
  [100, 128],
  [87, 135.2],
  [75.4, 141],
  [73, 147.2],
  [71.8, 153.4],
];
const CLOSED = { metal: GOLD.base, ink: INK, shade: NAVY.deep };

const front = (k: Kit) => {
  const on = ROUND.front;
  return (
    bodice(k, CUT.whole, clothFill(k, "gown", NAVY, span(68, 132)), folds(k), {
      fabric: NAVY,
      ink: INK,
      shade: SHADE,
      sewnOn:
        rims(on) +
        medallions(k, on, [[0.03, 139.6, 0.98]]) +
        lake(k, on, [-0.28, 0.28]) +
        fading(k, "far", on.down(0.99, 124, 167), 12, NAVY.deep, 0.55, true) +
        placket(NAVY),
    }) +
    standCollar(k, NAVY, WHITE, false) +
    buttons("down", CLOSED, BUTTONS)
  );
};
const profile = (k: Kit) => {
  const on = ROUND.side;
  return (
    k.form(
      CUT.side,
      clothFill(k, "gown", NAVY, span(70, 132)),
      folds(k) +
        rims(on) +
        lake(k, on, [-0.3, 0.26]) +
        fading(k, "far", on.down(0.99, 116, 167), 12, NAVY.deep, 0.55, true) +
        headShade(k, NAVY, SHADE),
      { outline: CUT.side.replace(/Z$/, "") },
    ) +
    standCollar(k, NAVY, WHITE, true) +
    buttons("left", CLOSED)
  );
};
const back = (k: Kit) => {
  const on = ROUND.front;
  return (
    bodice(k, CUT.whole, clothFill(k, "gown", NAVY, span(68, 132)), folds(k), {
      fabric: NAVY,
      ink: INK,
      shade: SHADE,
      sewnOn:
        seam(on.down(0, 112, 170), NAVY, 1.3) +
        rims(on) +
        lake(k, on, [-0.28, 0.28]),
    }) + standCollar(k, NAVY, WHITE, false)
  );
};
export const gown: Record<RedesignView, (k: Kit) => string> = {
  down: front,
  left: profile,
  up: back,
};
