import { flat, group, line } from "../../../../champion-redesign/kit";
import type { Kit, Piece, TailorView } from "../../types";
import { goldCollar, heartOf } from "../../vestment/mantle";
import { gloss, tile } from "../../vestment/porcelain";
import { pleatedRobe, silkPanel } from "../../vestment/robe";
import { stone } from "../../vestment/stone";
import { LEAF, WARE, WAX } from "./ware";

/** A pleated robe the white of wax, a panel of leaf-green down it. */
const taper =
  flat("M-3.4 14V-2H3.4V14Z", "#fff6df") +
  flat("M0 -16Q5.4 -8 3.4 -3.6Q0 -1 -3.4 -3.6Q-5.4 -8 0 -16Z", "#ffd66b") +
  line("M-9 -4L-6 -5M9 -4L6 -5M-7 -13L-5 -11M7 -13L5 -11", "#ffe58a", 1.6);
/** Clear of the mantle, which hangs lower from Stage II. */
const CLEAR = [
  "translate(0 4) scale(.8)",
  "translate(0 8) scale(.62)",
  "translate(0 8) scale(.62)",
];
export const robe =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    pleatedRobe(k, dir, WAX, WARE.glaze) +
    silkPanel(k, dir, LEAF, group(taper, CLEAR[stage - 1]));

/**
 * A mantle of ware that ran like wax and set: drops of every length round the
 * shoulders, gold where they were mended; a second pour from Stage II.
 */
const POUR = {
  round:
    "M72 113Q100 126 128 113Q142 117 148 130Q150 141 145 143.6Q140 144 139.4 137Q138 131 134.6 133Q133 146 128.4 148Q123.6 148 123.4 139Q121 134 118 137Q118 152 112.6 154Q107 154 107 143Q104 138 100 138Q96 138 93 143Q93 150 87.6 150.4Q82.4 150 82.4 139Q79 134 76.6 139Q76.4 152 71.6 152.6Q67 152 66.6 137Q64 131 61.4 134Q60 143 55.4 142.6Q50.4 141 52 130Q58 117 72 113Z",
  left: "M76 113Q99 125 124 113Q131 119 131 130Q130 142 126 143Q121.6 142.6 121.6 134Q119 130 116 134Q116 147 111 148.6Q105.6 148 105.6 137Q102 133 99 137Q98.6 153 93.4 154Q88 153 88 140Q85.4 135 82.6 139Q82 149 77.6 149Q72.6 148 72 136Q70 122 76 113Z",
};
const pour = (k: Kit, name: string, cut: keyof typeof POUR, colored: boolean) =>
  tile(k, name, POUR[cut], WARE, {
    span: [60, 114, 140, 150],
    rim: 1.3,
    colored,
    inner: colored
      ? ""
      : gloss(
          cut === "left"
            ? "M80 122Q78 130 78.4 141M94 128V146M111 127V141"
            : "M62 125Q57 130 56.6 136M72 124Q71 134 72 146M88 129V144M112.6 129V147M129 125V141",
          1.8,
          0.95,
        ),
  });
export const mantle =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    const cut = dir === "left" ? "left" : "round";
    return (
      (stage < 2
        ? ""
        : group(
            pour(k, "under", cut, true),
            cut === "left"
              ? "translate(100 113) scale(-1.03 1.2) translate(-101 -113)"
              : "translate(100 113) scale(-1.05 1.2) translate(-100 -113)",
          )) + pour(k, "pour", cut, false)
    );
  };
export const collar =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    goldCollar(k, dir, WARE) +
    (dir === "up"
      ? ""
      : stone(k, "heart", WARE, heartOf(dir), 4.4 + stage * 0.5));
