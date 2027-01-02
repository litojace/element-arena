import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold, headShade } from "../../folds";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import {
  WRAITH_CUFF,
  wraithRobe,
  wraithSleeves,
  type WraithSleeve,
} from "../../wraith";
import { EDGE, VELVET } from "../kit/cloth";
import { constellation, type Constellation } from "../kit/constellation";
import { diadem, type Diadem } from "../kit/diadem";
import { corded } from "../kit/trim";

const ROUND = drape([
  [118, 78, 122, 5],
  [142, 70, 131, 6],
  [170, 58, 146, 6],
]);
/** The bright edge that is left when one thing passes before another. */
const ECLIPSE: Constellation = {
  dots: [
    [4, -8.8, 1.3],
    [-3.6, -5.6, 1.8],
    [-7, 0.6, 2.2],
    [-3.8, 6.6, 1.4],
    [4.2, 9.4, 1.6],
    [-1.2, 0.8, 1.2],
  ],
  runs: [[0, 1, 2, 3, 4, 5, 0]],
};
const DIADEM: Diadem = {
  head: "duskveil",
  brow: 58,
  nape: 66,
  crystals: [
    { round: 0, tall: 14, wide: 14, cut: "round" },
    { round: -30, tall: 8.6, wide: 7.6 },
    { round: 30, tall: 8.6, wide: 7.6 },
  ],
};
/** The magister's two bands down the front. */
const bands = (dir: RedesignView) => {
  if (dir === "up") return "";
  const c = frontOf(dir);
  return [-0.36, 0.36]
    .map((u) =>
      corded(ROUND.down(c + (dir === "left" ? u * 0.7 : u), 118, 178), 2.2),
    )
    .join("");
};
const robe = (k: Kit, dir: RedesignView) =>
  wraithRobe(
    k,
    dir,
    VELVET,
    bands(dir) +
      (dir === "up"
        ? ""
        : constellation(
            ROUND,
            ECLIPSE,
            [dir === "left" ? 0.42 : 0, 146],
            1.15,
          )),
  );
const sleeve: WraithSleeve = (k, cut) =>
  k.form(
    cut.cloth,
    clothFill(k, "sleeve", VELVET, [118, 122, 150, 152]),
    fold(
      k,
      "sf",
      [
        [124, 122],
        [136, 138],
        [139, 160],
      ],
      8,
      VELVET,
      { depth: 0.7 },
    ) +
      line(WRAITH_CUFF, VELVET.deep, 5.6, 0.7) +
      line("M126.4 154Q142 158.6 153 151.8", EDGE.base, 2.8) +
      line("M126.6 153.4Q142 157.8 152.6 151.2", EDGE.light, 0.9, 0.9) +
      headShade(k, VELVET, [112, 128]),
    { outline: cut.edge },
  );

/** Duskveil "Eclipse Magister": a magister's wide-sleeved robe, a diadem on its hood. */
export const DUSKVEIL: TailoredCostume = {
  dress: (view) => ({
    ...wraithSleeves(view, sleeve, "#0d0d27"),
    body: { over: (k) => robe(k, view.dir) },
    head: { over: (k) => diadem(k, view.dir, DIADEM) },
  }),
};
