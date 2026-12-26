import { flat, line, path, smooth } from "../../../champion-redesign/kit";
import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import type { Kit, TailoredCostume } from "../types";
import { sewn, type Drape } from "../drape";
import { frontOf } from "../stars-stripes/props/open-vest";
import { sleevesHanging } from "./props/coat-sleeves";
import { coatCut, raincoat } from "./props/raincoat";
import { roundCollar } from "./props/round-collar";
import { rubber } from "./props/rubber";
import { souwester, type Souwester } from "./props/souwester";

const INK = "#2c3014";
const OLIVE = rubber("#8f8a3c", "#4f4a1a"),
  KHAKI = rubber("#f2e2a8", "#a88a4a"),
  BIBS = rubber("#c4b85a", "#7a6c26"),
  /** The hat, where the light falls full. */
  SHINY = rubber("#aaa143", "#5a541d"),
  STEEL = "#dfe3e6";
const COAT = coatCut({ hem: 160, flare: 37 });
const sleeves = sleevesHanging(
  { cloth: OLIVE, ink: INK, turned: KHAKI },
  ARM_POSES.wombolder,
  0.68,
);
/** Short over the brow, long down the neck. */
const HAT: Souwester = {
  head: "wombolder",
  cloth: SHINY,
  band: KHAKI,
  brow: 59,
  nape: 68,
  top: 38,
  brim: { out: 10, front: 7, behind: 24 },
};
/** The clip of a strap: a wire loop over a stud. */
const clip = path(
  "M-3.4 -3.6H3.4L4.4 3.4H-4.4Z",
  STEEL,
  ` stroke="${INK}" stroke-width="1.5"`,
);
/** The bib of its waders, where the coat hangs open. */
const HALF = 0.5;
/** The bib's top edge, clear of the collar. */
const BIB = 134;
const bib = (on: Drape, dir: RedesignView) => {
  if (dir === "up") return "";
  const c = frontOf(dir),
    down = (u: number, from: number, to: number) =>
      smooth(on.down(c + u, from, to), false),
    top = on.level(BIB, c - HALF, c + HALF);
  const straps = [-0.2, 0.2].map((u) => down(u, 104, BIB + 2)).join("");
  return (
    flat(on.band(100, 172, c - HALF, c + HALF), OLIVE.deep) +
    flat(on.band(BIB, 172, c - HALF, c + HALF), BIBS.base) +
    flat(on.band(BIB, 172, c + HALF * 0.4, c + HALF), BIBS.deep, 0.35) +
    line(straps, INK, 7.4) +
    line(straps, BIBS.base, 4.8) +
    line(top, BIBS.deep, 3.4) +
    line(on.level(BIB + 2.6, c - HALF, c + HALF), BIBS.light, 1.4, 0.9) +
    [-0.2, 0.2].map((u) => sewn(clip, on.spot(c + u, BIB + 2))).join("") +
    // The coat's two edges, thick, and the shade they throw on it.
    [-HALF, HALF]
      .map((u) => down(u, 104, 170))
      .map(
        (d) =>
          line(d, INK, 5.6, 0.5) +
          line(d, OLIVE.deep, 4) +
          line(d, OLIVE.base, 2.4),
      )
      .join("")
  );
};
const coat = (k: Kit, dir: RedesignView) =>
  raincoat(k, dir, {
    cut: COAT,
    cloth: OLIVE,
    ink: INK,
    sewnOn: (_, on) => bib(on, dir),
  }) + roundCollar(k, dir, KHAKI);

/**
 * Wombolder "Mudlark": an olive coat hung open over the bib of its waders, and
 * a sou'wester long at the neck, dressed to stand in the mud all day.
 */
export const WOMBOLDER: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: { over: (k) => coat(k, dir) },
      flame: { keep: "", over: (k) => souwester(k, dir, HAT) },
    };
  },
};
