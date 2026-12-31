import { group, line, mirrored } from "../../../../champion-redesign/kit";
import { backCloth, type BackCloth } from "../../back-cloth";
import { clothFill } from "../../fabric";
import { fold, hem } from "../../folds";
import type { Kit, Piece, TailorView } from "../../types";
import { goldCollar, heartOf } from "../../vestment/mantle";
import { gloss, goldLine, tile } from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { yuzu } from "./sun";
import { LINEN, ROSE, WARE } from "./ware";

/** A bathrobe for a barrel, to the feet; crossed over in front. */
const ROBE = {
  down: "M71 114Q100 118 129 114Q143 124 147 146Q150 159 151 168Q126 174 100 174Q74 174 49 168Q50 159 53 146Q57 124 71 114Z",
  up: "M70 114Q100 118 130 114Q144 124 148 146Q151 159 152 168Q126 174.4 100 174.4Q74 174.4 48 168Q49 159 52 146Q56 124 70 114Z",
  left: "M80 114Q104 106 124 114Q141 122 149 138Q155 152 156 167Q132 174 111 174Q88 174 67 168Q66 148 70 134Q73 122 80 114Z",
};
const HEM = {
  down: "M47 164Q74 170 100 170Q126 170 153 164",
  up: "M46 164Q74 170.4 100 170.4Q126 170.4 154 164",
  left: "M65 164Q88 170 111 170Q132 170 158 163",
};
const FOLDS = {
  down: [58, 70, 86, 114, 130, 142],
  up: [58, 72, 88, 112, 128, 142],
  left: [74, 88, 104, 122, 138, 149],
};
const LAPEL = "M127 113Q112 132 90 152L84 172",
  SASH = {
    round: "M52 149Q100 161 148 149L149.4 160Q100 171 50.6 160Z",
    left: "M68 150Q110 161 152 148L154.6 159Q111 171 67 160Z",
  },
  KNOT =
    "M100 152Q88 142 80 148Q77 157 88 159L79 172L91 169L100 157L109 169L121 172L112 159Q123 157 120 148Q112 142 100 152Z";
const knot = (k: Kit, at: string) =>
  group(
    k.form(
      KNOT,
      clothFill(k, "knot", ROSE, [82, 144, 118, 170]),
      goldLine(KNOT, 1.8),
    ),
    at,
  );
export const bathrobe =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    k.form(
      ROBE[dir],
      clothFill(k, "robe", LINEN, [54, 126, 148, 164]),
      FOLDS[dir]
        .map((x, i) => {
          const middle = dir === "left" ? 111 : 100;
          return fold(
            k,
            `f${i}`,
            [
              [middle + (x - middle) * 0.7, 126],
              [middle + (x - middle) * 0.92, 148],
              [x, 172],
            ],
            8,
            LINEN,
            { depth: 0.75 },
          );
        })
        .join("") +
        (dir === "down"
          ? line(LAPEL, ROSE.base, 7) + goldLine(LAPEL, 1.8)
          : "") +
        line(HEM[dir], WARE.glaze, 9, 0.95) +
        goldLine(HEM[dir], 2.2),
    ) +
    k.form(
      SASH[dir === "left" ? "left" : "round"],
      clothFill(k, "sash", ROSE, [56, 150, 146, 164]),
      goldLine(SASH[dir === "left" ? "left" : "round"], 2.4),
    ) +
    (dir !== "up"
      ? ""
      : stage < 2
        ? knot(k, "translate(0 -2)") +
          group(yuzu(k, "sign", 8, false), "translate(100 136)")
        : backCloth(k, "wrap", "up", WRAP) +
          group(yuzu(k, "sign", 11), "translate(100 152)"));

/** From Stage II, a second towel for a cape, the sunrise woven in its end. */
const END = {
  up: "M153 163Q128 174 100 174Q72 174 47 163",
  left: "M170 158Q152 172 126 170",
};
const WRAP: BackCloth = {
  cloth: ROSE,
  cut: {
    up: "M72 116Q100 126 128 116Q146 136 153 163Q128 174 100 174Q72 174 47 163Q54 136 72 116Z",
    left: "M112 114Q132 112 142 122Q158 138 170 158Q152 172 126 170Q115 142 112 114Z",
  },
  worked: (dir) => hem(END[dir], ROSE, WARE.glaze, LINEN.light, 4),
};
export const wrap = (k: Kit) => backCloth(k, "wrap", "left", WRAP);

/** Clouds of glaze over the shoulders; from Stage II a second bank. */
const CLOUD =
    "M-22 9Q-27 0 -18 -5Q-16 -14 -6 -12Q2 -19 10 -11Q21 -12 21 -2Q26 6 18 11Q10 15 3 10Q-5 16 -11 10Q-18 14 -22 9Z",
  CURL = "M-12 5Q-14 -3 -6 -4Q1 -3 -2 3M8 5Q5 -2 12 -3Q18 -1 15 4";
const cloud = (k: Kit, name: string, at: string, colored = false) =>
  group(
    tile(k, name, CLOUD, WARE, {
      span: [-20, -12, 20, 12],
      colored,
      rim: 1.4,
      inner:
        line(CURL, WARE.pool, 1.6, 0.75) + gloss("M-19 0Q-17 -4 -13 -5", 2),
    }),
    at,
  );
const bank = (k: Kit, name: string, stage: number) =>
  (stage < 2
    ? ""
    : cloud(k, `${name}b`, "translate(146 131) rotate(38) scale(.8)", true)) +
  cloud(k, `${name}a`, "translate(135 121) rotate(20) scale(.98)");
export const clouds =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    dir === "left"
      ? cloud(k, "cn", "translate(112 124) scale(.86)")
      : bank(k, "cr", stage) + mirrored(bank(k, "cl", stage));
export const collar =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    goldCollar(k, dir, WARE) +
    (dir === "up"
      ? ""
      : stone(k, "heart", WARE, heartOf(dir), 4 + stage * 0.5));
