import { line, mirrored, type Pt } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { fold, hem } from "../../folds";
import { fromBehindToo, paired } from "../../pair";
import type { Kit, Piece, TailoredLayer, TailorView } from "../../types";
import { fringe, type Fringe } from "../../vestment/feathers";
import { goldCollar, heartOf } from "../../vestment/mantle";
import { goldLine } from "../../vestment/porcelain";
import { pleatedRobe, silkOverTail, silkPanel } from "../../vestment/robe";
import { stone } from "../../vestment/stone";
import { cloud, IVORY, STORM_SILK, WARE } from "./ware";

/** The cloud on its panel, clear of the mantle, which hangs lower each stage. */
const CREST = [
  "translate(0 4.5) scale(.78)",
  "translate(0 8) scale(.6)",
  "translate(0 8) scale(.56)",
];
/** Its pleated robe, a panel of storm silk down it. */
export const robe =
  ({ dir, stage }: TailorView) =>
  (k: Kit) =>
    pleatedRobe(k, dir, IVORY, WARE.glaze) +
    silkPanel(k, dir, STORM_SILK, cloud(CREST[stage - 1]!, "#d9f6ff"));

/** Behind, on its tail (which is drawn turned round there), a fall of the same silk over the root of its tail. */
export const overTail = (k: Kit) =>
  mirrored(
    silkOverTail(k, STORM_SILK, cloud("translate(0 1) scale(.9)", "#d9f6ff")),
  );

/** The collar, its stone on the chest. */
export const collar =
  ({ dir, stage }: TailorView) =>
  (k: Kit) =>
    goldCollar(k, dir, WARE) +
    (dir === "up"
      ? ""
      : stone(k, "heart", WARE, heartOf(dir), 4.4 + stage * 0.5));

/** The cloak, from Stage II: ivory outside, the storm for a lining. */
const CLOAK = {
  round:
    "M76 115Q100 124 124 115Q143 128 153 166Q147 172 138 169Q127 174.6 114 171Q100 176 86 171Q73 174.6 62 169Q53 172 47 166Q57 128 76 115Z",
  left: "M102 113Q120 112 128 121Q146 138 158 164Q152 171 143 168Q133 174 122 170Q114 173.6 106 171Q100 142 102 113Z",
};
const COPE_HEM = {
  round:
    "M153 166Q147 172 138 169Q127 174.6 114 171Q100 176 86 171Q73 174.6 62 169Q53 172 47 166",
  left: "M158 164Q152 171 143 168Q133 174 122 170Q114 173.6 106 171",
};
const copeRuns: Record<"round" | "left", readonly (readonly Pt[])[]> = {
  round: [
    [
      [80, 122],
      [68, 146],
      [62, 172],
    ],
    [
      [91, 125],
      [84, 148],
      [81, 174],
    ],
    [
      [109, 125],
      [116, 148],
      [119, 174],
    ],
    [
      [120, 122],
      [132, 146],
      [138, 172],
    ],
  ],
  left: [
    [
      [112, 118],
      [122, 144],
      [126, 172],
    ],
    [
      [122, 120],
      [138, 144],
      [146, 170],
    ],
  ],
};
export const cloak =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    if (stage < 2) return "";
    const cut = dir === "left" ? "left" : "round";
    const art = k.form(
      CLOAK[cut],
      clothFill(k, "cloak", IVORY, [56, 128, 146, 164]),
      copeRuns[cut]
        .map((run, i) => fold(k, `co${i}`, run, 9, IVORY, { depth: 0.7 }))
        .join("") +
        line(COPE_HEM[cut], WARE.pool, 15, 0.95) +
        line(COPE_HEM[cut], WARE.glaze, 9) +
        hem(COPE_HEM[cut], STORM_SILK, "#eab03a", "#fff6cc", 1.8),
    );
    return dir === "left" ? art : fromBehindToo(dir, art);
  };

/**
 * Its own glider wings turned an angel's: bound in gold, and from Stage II
 * fringed with porcelain feathers, longer and more at Stage III. Never a
 * second pair (docs/goldmend.md).
 */
const WING =
  "M126 121Q156 124 167 152Q168 157 163 155Q152 149 144 157Q141 160 138 157Q130 150 124 141Q120 131 126 121Z";
const FRINGE: Record<2 | 3, Fringe> = {
  2: { joint: [125, 128], turns: [-34, -50, -66, -82], long: 50 },
  3: { joint: [125, 128], turns: [-34, -52, -70, -88, -106, -122], long: 64 },
};
export const wings = ({ dir, stage }: TailorView): TailoredLayer => ({
  ...(stage > 1 && {
    under: (k) =>
      paired(
        dir,
        fringe(k, "f", WARE, FRINGE[stage as 2 | 3]),
        fringe(k, "g", WARE, FRINGE[stage as 2 | 3]),
      ),
  }),
  over: () => paired(dir, goldLine(WING, 2.6)),
});
