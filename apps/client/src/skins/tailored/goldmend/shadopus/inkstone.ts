import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import { fromBehindToo } from "../../pair";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { halo, onHalo, type Halo } from "../../vestment/halo";
import { gloss, goldLine, goldwork, tile } from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { INK, WARE, WASH } from "./ware";

/**
 * Its inkstone, worn as a hat, so that it is always at hand (at eight hands).
 * The well is full, and it has run over the edge a little, which is the glaze.
 */
const BAND = {
  down: "M57 83Q54 58 66 48H134Q146 58 143 83Q122 70.6 100 70.6Q78 70.6 57 83Z",
  left: "M56 85Q54 60 70 48H136Q150 60 145 82Q128 83 112 80Q84 73 56 85Z",
  up: "M57 87Q53 60 66 48H134Q147 60 143 87Q122 95 100 95Q78 95 57 87Z",
};
const RUN = {
  down: "M64 48H136Q144 54 144 66Q141 77 136 69Q131 62 126 64Q122 73 116 68Q112 62 104 64Q96 69 92 64Q87 61 83 65Q79 76 74 69Q70 63 66 68Q59 76 57 66Q56 54 64 48Z",
  left: "M68 48H138Q149 56 148 68Q144 79 138 70Q133 64 128 67Q124 79 118 72Q114 64 106 66Q98 71 94 66Q88 62 83 66Q79 78 74 70Q70 64 66 69Q59 78 56 67Q58 54 68 48Z",
  up: "M64 48H136Q146 56 146 68Q142 80 136 72Q131 64 126 68Q123 86 116 78Q112 66 104 70Q96 76 93 69Q88 64 84 71Q81 88 75 78Q71 66 67 71Q60 80 55 70Q55 56 64 48Z",
};
const TOP =
    "M49 40Q50 28 73 25Q100 22 127 25Q150 28 151 40Q151 50 129 53Q100 56 71 53Q49 50 49 40Z",
  SIDE =
    "M49 40Q49 50 71 53Q100 56 129 53Q151 50 151 40V47Q150 59 128 62Q100 65 72 62Q50 59 49 47Z",
  WELL =
    "M84 30Q104 27.6 124 30Q142 32.6 142.6 39.6Q142 46 124 48.6Q104 50.6 86 48.6Q95 44 93 39Q92 33.4 84 30Z";
const slab = (k: Kit) =>
  tile(k, "side", SIDE, WARE, {
    span: [52, 44, 146, 62],
    colored: true,
    rim: 1.4,
    inner: gloss("M56 53Q64 58 78 58.6", 2),
  }) +
  tile(k, "top", TOP, WARE, {
    span: [54, 26, 146, 52],
    rim: 1.6,
  }) +
  flat(WELL, INK) +
  flat(
    WELL,
    k.linear(
      "well",
      [90, 30, 138, 48],
      [
        [0, WARE.pool],
        [0.6, WASH[0]],
        [1, WASH[1]],
      ],
    ),
  ) +
  goldLine(WELL, 1.4) +
  line("M104 34.6Q118 33 130 36", "#c9befc", 2.2, 0.9) +
  dot(135, 39.4, 1.6, 1.2, "#ffffff") +
  // The ink stick it is ground from, left on the dry end.
  group(
    goldwork(k, "stickEnd", "M-14 -4H-7V5H-14Z", [-14, -4, -7, 5]) +
      tile(k, "stick", "M-8 -4H14Q16 0 14 5H-8Z", WARE, {
        span: [-8, -4, 14, 5],
        colored: true,
        rim: 1,
        inner: gloss("M-4 -1.4H9", 1.4),
      }),
    "translate(74 36) rotate(-7)",
  );
const HALO: Halo = {
  x: 100,
  y: 12.6,
  rx: 20,
  ry: 4,
  light: WARE.light,
  ink: INK,
};
const glory = (k: Kit, stage: number) =>
  halo(HALO, 2.8) +
  (stage < 3 ? [0] : [-0.8, 0, 0.8])
    .map((t, i) => stone(k, `hs${i}`, WARE, onHalo(HALO, t), 2))
    .join("");
export const headgear = ({ dir, stage }: TailorView): TailoredLayers => ({
  head: {
    over: (k) =>
      tile(k, "band", BAND[dir], WARE, {
        span: [60, 50, 142, 84],
        rim: 1.4,
        inner: flat(RUN[dir], WASH[0]) + line(RUN[dir], WASH[1], 1.6, 0.8),
      }) +
      fromBehindToo(
        dir,
        group(slab(k), "translate(100 62) scale(.93) translate(-100 -62)"),
      ),
  },
  flame: {
    keep: "",
    ...(stage > 1 && { over: (k) => glory(k, stage) }),
  },
});
