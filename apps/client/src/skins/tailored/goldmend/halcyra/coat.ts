import { group, line } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { hem } from "../../folds";
import { backCloth, type BackCloth } from "../../back-cloth";
import type { Kit, Piece, TailorView } from "../../types";
import { goldCollar } from "../../vestment/mantle";
import { gloss, goldLine, goldwork, tile } from "../../vestment/porcelain";
import { pleatedRobe } from "../../vestment/robe";
import { CLOUD, DAWN, letter, postSign, WARE } from "./ware";

/** A herald's tabard over a pleated robe, scalloped at the hem. */
const TABARD = {
  round:
    "M80 111Q100 119 120 111L127 156Q122 163 116.4 157Q111 164 105.4 158Q100 165 94.6 158Q89 164 83.6 157Q78 163 73 156Z",
  left: "M84 111Q100 118 115 111L124 156Q119 163 113.6 157Q108 164 102.4 158Q97 165 91.6 158Q86 164 80.6 157Q76 162 71.4 156Q73 130 84 111Z",
};
/** The mail bag on its breast, so full that it won't close. */
const BAG = "M-20 -6Q-21 14 -15 17H15Q21 14 20 -6Z",
  FLAP = "M-22 -9H22Q23 4 12 7Q0 11 -12 7Q-23 4 -22 -9Z";
const bag = (k: Kit, at: string) =>
  group(
    group(letter(k, "l1", false), "translate(-8 -11) rotate(-14) scale(.8)") +
      group(letter(k, "l2", false), "translate(8 -12) rotate(11) scale(.8)") +
      k.form(
        BAG,
        clothFill(k, "bag", DAWN, [-16, -4, 16, 16]),
        goldLine("M-18 11Q0 15 18 11", 1.6),
      ) +
      k.form(
        FLAP,
        clothFill(k, "flap", DAWN, [-18, -8, 18, 8]),
        goldLine(FLAP, 2.2),
      ) +
      goldwork(k, "clasp", "M-5 4H5V12Q0 16 -5 12Z", [-4, 4, 5, 13]),
    at,
  );
const STRAP = {
  round: "M76 118L88 142M124 118L112 142",
  left: "M100 116L84 142",
};
export const heraldCoat =
  (view: TailorView): Piece =>
  (k) => {
    const { dir, stage } = view,
      cut = dir === "left" ? "left" : "round";
    return (
      pleatedRobe(k, dir, CLOUD, WARE.glaze) +
      tile(k, "tabard", TABARD[cut], WARE, {
        span: [78, 114, 124, 160],
        rim: 1.8,
        inner:
          line(TABARD[cut], WARE.glaze, 12, 0.5) +
          gloss(dir === "left" ? "M80 124L77 146" : "M82 122L79 146", 2),
      }) +
      (dir === "up"
        ? (stage > 1 ? backCloth(k, "cape", "up", CAPE) : "") +
          postSign(k, "sign", "translate(100 146) scale(.84)")
        : line(STRAP[cut], WARE.pool, 6.4) +
          line(STRAP[cut], DAWN.light, 3) +
          bag(
            k,
            dir === "left"
              ? "translate(84 148) scale(.62 .86)"
              : "translate(100 149) scale(.94)",
          ))
    );
  };

/** From Stage II, a rider's cape the color of the sky it rode out of. */
const HEMLINE = {
  up: "M139 162Q120 172 100 171Q80 172 61 162",
  left: "M157 160Q138 173 112 168",
};
const CAPE: BackCloth = {
  cloth: DAWN,
  cut: {
    up: "M78 116Q100 126 122 116Q132 138 139 162Q120 172 100 171Q80 172 61 162Q68 138 78 116Z",
    left: "M100 114Q121 112 129 121Q146 138 157 160Q138 173 112 168Q104 142 100 114Z",
  },
  worked: (dir) => hem(HEMLINE[dir], DAWN, WARE.glaze, CLOUD.light, 4),
};
export const cape = (k: Kit) => backCloth(k, "cape", "left", CAPE);
export const collar =
  ({ dir }: TailorView): Piece =>
  (k) =>
    goldCollar(k, dir, WARE);
