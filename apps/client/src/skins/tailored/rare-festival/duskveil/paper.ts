import { group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { headShade } from "../../folds";
import type { Kit, TailoredCostume } from "../../types";
import {
  WRAITH_CUFF,
  wraithRobe,
  wraithSleeves,
  type WraithSleeve,
} from "../../wraith";
import { silkTassel } from "../kit/tassel";
import { KEEPER } from "./cloth";

const { ink, robe, crimson, gold } = KEEPER;
/** The crimson hem, two gold threads run along its top. */
const HEM = "M44 160Q100 169 156 160V186H44Z",
  THREADS = "M44 160.6Q100 169.6 156 160.6M44 157Q100 166 156 157";
const long = (k: Kit, dir: RedesignView) =>
  wraithRobe(
    k,
    dir,
    robe,
    path(
      HEM,
      clothFill(k, "hem", crimson, [66, 164, 136, 172]),
      ' stroke="none"',
    ) +
      line(THREADS, gold, 1.5) +
      (dir === "up"
        ? ""
        : line(
            dir === "left" ? "M86 112Q84 136 82 178" : "M100 112V180",
            robe.deep,
            2,
          )),
  );
const sleeve: WraithSleeve = (k, cut) =>
  k.form(
    cut.cloth,
    clothFill(k, "sleeve", robe, [114, 120, 150, 156]),
    line(
      "M124 128Q134 138 137 152M116 126Q124 136 128 150",
      robe.deep,
      2,
      0.6,
    ) + headShade(k, robe, [114, 132]),
    { outline: cut.allRound },
  ) +
  k.form(
    WRAITH_CUFF,
    clothFill(k, "cuff", crimson, [126, 150, 153, 156]),
    line("M127 149.6Q140 154.2 151 147.4", gold, 1.4),
  );
/** A knot of red cord at the throat, two loops, and its tassel. */
const knot = (k: Kit, dir: RedesignView) => {
  if (dir === "up") return "";
  const x = dir === "left" ? 86 : 100,
    y = 125,
    loops = "M0 0Q-9 -8 -12 -2Q-11 5 0 0Q9 -8 12 -2Q11 5 0 0";
  return (
    silkTassel(k, "tassel", {
      from: [x, y],
      to: [x, y + 9],
      ink,
      silk: crimson,
      bound: gold,
      long: 14,
    }) +
    group(
      line(loops, ink, 5.4) +
        line(loops, crimson.base, 3) +
        path(
          "M-3.4 -3Q0 -4.6 3.4 -3V3Q0 4.6 -3.4 3Z",
          crimson.base,
          ` stroke="${ink}" stroke-width="1.6"`,
        ) +
        line("M-3 0H3", gold, 1.2),
      `translate(${x} ${y})`,
    )
  );
};

/**
 * Duskveil "Paper Lantern": a lantern keeper's long plum robe with a crimson
 * hem, a red knot and tassel at its throat.
 */
export const PAPER_LANTERN: TailoredCostume = {
  takesOff: ["scarf"],
  dress: (view) => ({
    ...wraithSleeves(view, sleeve, ink),
    body: { over: (k) => long(k, view.dir) + knot(k, view.dir) },
  }),
};
