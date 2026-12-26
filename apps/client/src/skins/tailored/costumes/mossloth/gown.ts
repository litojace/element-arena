import {
  dot,
  flat,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fivePanelGown } from "../../five-panel-gown";
import { hem } from "../../folds";
import type { Kit } from "../../types";
import { CORD, GAUZE, GOLD, INK, JADE, SHADE, SHEER, WHITE } from "./cloth";

/**
 * A scholar's áo the: plain black gauze over white, cut long and straight to
 * the ankle, slit at both sides. All his ornament is one piece of jade.
 */
type Side = "front" | "side";
const HEM = 162;
const CUT: Record<Side, string> = {
  front:
    "M85 106Q78 112 75 121Q71 132 70 143Q68.6 154 67 162Q83 166.6 100 166.6Q117 166.6 133 162Q131.4 154 130 143Q129 132 125 121Q122 112 115 106Z",
  side: "M87 106Q81 112 77.4 121.6Q74 132 73 143Q71.8 154 70.6 162Q86 166.6 102 166.6Q119 166.4 134 161.6Q132 153 130 143Q128.6 131 122.6 120.6Q119 112 113 106Z",
};
/** The tunic's hem, a finger past the gown's. */
const TUNIC: Record<Side, string> = {
  front:
    "M72 150Q69.4 160 67.6 168Q83 172.6 100 172.6Q117 172.6 132.4 168Q130.6 160 128 150Z",
  side: "M75 150Q72.6 160 71.2 168Q86 172.6 102 172.6Q119 172.4 133.4 167.6Q131.4 159 129 150Z",
};
/** The slit over the hip in profile, the white between its two edges. */
const SLIT: Record<"open" | "shade" | "edges", string> = {
  open: "M116 143Q114.4 156 114 168H122.4Q120 156 117.4 143Z",
  shade: "M117.4 145Q118.8 157 119.6 168H122.4Q120 156 117.4 143Z",
  edges: "M116 143Q114.4 156 114 168M117.4 143Q120 156 122.4 168",
};
const slit = () =>
  flat(SLIT.open, WHITE.base) +
  flat(SLIT.shade, WHITE.deep, 0.6) +
  line(SLIT.edges, INK, 1.6);
/** Light along both sides: on a dark court black cloth is lost without it. */
const rims = (on: Drape) =>
  line(smooth(on.down(-0.9, 126, 160), false), GAUZE.light, 1.6, 0.85) +
  line(smooth(on.down(0.9, 126, 160), false), GAUZE.light, 1.3, 0.7);

/** A ring of jade on a red cord, hung from the closing at his side. */
const JADE_AT: Record<Exclude<RedesignView, "up">, Pt> = {
  down: [84.6, 139],
  left: [80, 142],
};
const jade = ([x, y]: Pt) =>
  line(`M${x} ${y}V${y + 5}M${x} ${y + 11}V${y + 14}`, INK, 3) +
  line(`M${x} ${y}V${y + 5}M${x} ${y + 11}V${y + 14}`, CORD, 1.6) +
  line(
    `M${x - 1.8} ${y + 14}l-.8 5M${x} ${y + 14}v5.4M${x + 1.8} ${y + 14}l.8 5`,
    CORD,
    1.4,
  ) +
  dot(x, y + 8.4, 4.4, 4.4, INK) +
  dot(x, y + 8.4, 3.5, 3.5, JADE.base) +
  dot(x + 0.5, y + 9, 2.6, 2.6, JADE.deep, 0.4) +
  dot(x, y + 8.4, 1.3, 1.3, INK) +
  dot(x - 1.5, y + 6.8, 1, 0.8, JADE.lit);

const gauze = fivePanelGown({
  cloth: GAUZE,
  under: WHITE,
  ink: INK,
  shade: SHADE,
  hem: HEM + 3,
  cut: CUT,
  on: {
    front: drape([
      [108, 81, 119, 4],
      [121, 75, 125, 5],
      [143, 70, 130, 5],
      [HEM, 67, 133, 4.6],
    ]),
    side: drape([
      [108, 84, 116, 4],
      [121, 77.4, 122.6, 5],
      [143, 73, 130, 5],
      [HEM, 70.6, 134, 4.8],
    ]),
  },
  folds: {
    front: [
      {
        run: [
          [85, 140],
          [83, 152],
          [82, 166],
        ],
        width: 6,
        depth: 0.7,
      },
      {
        run: [
          [117, 130],
          [120, 148],
          [121, 166],
        ],
        width: 7,
        depth: 0.75,
      },
      {
        run: [
          [103, 146],
          [102, 156],
          [102, 167],
        ],
        width: -4,
        depth: 0.5,
      },
    ],
    side: [
      {
        run: [
          [88, 136],
          [86, 150],
          [85, 166],
        ],
        width: 6,
        depth: 0.65,
      },
    ],
  },
  worn: (_, on, dir) =>
    flat(CUT[dir === "left" ? "side" : "front"], WHITE.base, SHEER) +
    rims(on) +
    hem(on.level(HEM - 0.6), GAUZE, GAUZE.deep, GAUZE.light, 1.8) +
    (dir === "left" ? slit() : ""),
  closed: { metal: GOLD, ink: INK, shade: GAUZE.deep },
  buttonsAt: [
    [100, 128],
    [88.4, 134.4],
    [79, 139.4],
    [76.6, 146.4],
    [75.4, 153.4],
  ],
});
export const gown = (k: Kit, dir: RedesignView) =>
  k.form(
    TUNIC[dir === "left" ? "side" : "front"],
    clothFill(k, "tunic", WHITE, [70, 162, 130, 170]),
    "",
  ) +
  gauze(k, dir) +
  (dir === "up" ? "" : jade(JADE_AT[dir]));
