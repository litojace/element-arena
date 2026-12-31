import { dot, flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { standCollar } from "../../five-panel";
import { fading, fold, headShade, hem, seam } from "../../folds";
import type { Kit } from "../../types";
import { knotted, MIDDLE, sideOf, type Side } from "../middle-jacket";
import { GOLD, RED, SHADE, WHITE } from "./cloth";

/**
 * New Year's best: a long gown, and over it a jacket with no sleeves that
 * closes down the middle, woven with old coins. Cut for a loaf of a body.
 */
export const CUT: Record<Side, string> = {
  front:
    "M72 111L128 111Q140 122 146.4 138Q151.4 152 153.4 165Q126 171 100 171Q74 171 46.6 165Q48.6 152 53.6 138Q60 122 72 111Z",
  side: "M84 111H121Q140 122 148.6 136Q154.4 150 156.6 165Q133 170.8 110 170.8Q86 170.8 61.6 165Q62.4 152 64.6 142Q71 123 84 111Z",
};
const VEST: Record<Side, string> = {
  front:
    "M72 111L128 111Q140 122 146.4 138L149.6 152Q125 160.4 100 160.4Q75 160.4 50.4 152L53.6 138Q60 122 72 111Z",
  side: "M84 111H121Q140 122 148.6 136L153 152Q132 160 110 160Q87 160 63 152L64.6 142Q71 123 84 111Z",
};
const ROUND: Record<Side, Drape> = {
  front: drape([
    [112, 71, 129, 4],
    [138, 53.6, 146.4, 6],
    [165, 46.6, 153.4, 7],
  ]),
  side: drape([
    [112, 83, 122, 4],
    [138, 65, 149.4, 6],
    [165, 61.6, 156.6, 6.8],
  ]),
};
/** An old coin: round, with a square hole, and four strokes for its legend. */
const roundel =
  dot(0, 0, 6.4, 6.4, GOLD.deep) +
  dot(0, 0, 5.4, 5.4, GOLD.base) +
  dot(0, 0, 4.1, 4.1, RED.base) +
  dot(0, 0, 3.4, 3.4, GOLD.base) +
  flat("M-1.5 -1.5H1.5V1.5H-1.5Z", RED.deep) +
  line("M-4.6 -2.6Q-2.6 -5 0.6 -4.8", GOLD.light, 1);
const COINS: Record<RedesignView, readonly (readonly [number, number])[]> = {
  down: [
    [-0.34, 128],
    [0.34, 128],
    [-0.3, 146],
    [0.3, 146],
  ],
  left: [
    [-0.1, 126],
    [0.3, 144],
    [-0.16, 146],
    [0.72, 146],
  ],
  up: [
    [-0.4, 128],
    [0.4, 128],
    [0, 140],
    [-0.56, 148],
    [0.56, 148],
  ],
};
const gown = (k: Kit, dir: RedesignView, on: Drape, side: Side) =>
  k.form(
    CUT[side],
    clothFill(k, "gown", GOLD, [48, 128, 152, 152]),
    [-0.5, 0.1, 0.56]
      .map((u, i) =>
        fold(k, `g${i}`, on.down(u, 146, 172), 7, GOLD, { depth: 0.55 }),
      )
      .join("") +
      hem(on.level(164), GOLD, RED.base, GOLD.light, 2.2) +
      (dir === "up" ? seam(on.down(0, 110, 170), GOLD, 1.2) : "") +
      // The jacket's shade on it.
      flat(on.band(146, 158), GOLD.deep, 0.45),
  );
const vest = (k: Kit, dir: RedesignView, on: Drape, side: Side) =>
  k.form(
    VEST[side],
    clothFill(k, "vest", RED, [52, 124, 148, 148]),
    COINS[dir].map(([u, v]) => sewn(roundel, on.spot(u, v))).join("") +
      fading(k, "vestfar", on.down(0.99, 112, 160), 14, RED.deep, 0.55, true) +
      hem(on.level(152.4), RED, GOLD.base, GOLD.light, 2) +
      (dir === "up"
        ? seam(on.down(0, 110, 160), RED, 1.2)
        : seam(on.down(MIDDLE[side], 112, 160), RED, 1.6) +
          [124, 136, 147]
            .map((v) => sewn(knotted(GOLD.base, RED), on.spot(MIDDLE[side], v)))
            .join("")) +
      headShade(k, RED, SHADE),
  );
export const clothes = (dir: RedesignView) => (k: Kit) => {
  const side = sideOf(dir),
    on = ROUND[side];
  return (
    gown(k, dir, on, side) +
    vest(k, dir, on, side) +
    (dir === "up" ? "" : standCollar(k, GOLD, WHITE, side === "side"))
  );
};
