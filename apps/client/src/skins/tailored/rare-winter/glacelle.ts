import { line, smooth } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { sideOf, type Side } from "../alma-mexicana/garment";
import { drape, type Drape } from "../drape";
import { clothFill, fabric } from "../fabric";
import { fading, fold, headShade } from "../folds";
import { frontOf } from "../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../types";
import { bobbleHat } from "./kit/bobble-hat";
import { SNOW } from "./kit/cloth";
import { fleeceEdge } from "./kit/fluff";
import { knitRoll } from "./kit/knit";
import { roundNeck } from "./kit/scarf";

const INK = "#1a2a5a";
const FELT = fabric("cotton", "#58a6ec", { light: "#c6e8ff", deep: "#2a5cab" }),
  BRIM = fabric("cotton", "#a9cdf6", { light: "#eaf6ff", deep: "#5a82c4" });
const HEM = 129.4;
/** Off both shoulders like the slope of a globe, short enough to leave its heart in view. */
const ON: Record<Side, Drape> = {
  front: drape([
    [107, 80, 120, 4],
    [118, 70, 130, 5],
    [HEM, 62, 138, 6],
  ]),
  side: drape([
    [107, 83, 117, 4],
    [118, 74, 126, 5],
    [HEM, 67, 133.4, 6],
  ]),
};
const cut = (on: Drape) => {
  const run = (u: -1 | 1) => on.down(u, 107, HEM, 4);
  return `${smooth(run(-1), false)}${smooth(on.along(HEM), false).replace("M", "L")}${smooth(run(1).reverse(), false).replace("M", "L")}Z`;
};
const capelet = (k: Kit, dir: RedesignView) => {
  const on = ON[sideOf(dir)];
  return (
    k.form(
      cut(on),
      clothFill(k, "capelet", FELT, [64, 110, 136, 134]),
      [-0.66, -0.26, 0.2, 0.62]
        .map((u, i) =>
          fold(k, `c${i}`, on.down(u, 114, HEM + 6), 7, FELT, { depth: 0.65 }),
        )
        .join("") +
        fading(k, "far", on.down(1, 108, HEM + 6), 12, FELT.deep, 0.5, true) +
        (dir === "up"
          ? ""
          : line(
              smooth(on.down(frontOf(dir), 112, HEM + 6), false),
              FELT.deep,
              2,
              0.85,
            )) +
        headShade(k, FELT, [110, 122]),
    ) +
    // The snow at the foot of the globe.
    fleeceEdge(on.level(HEM), SNOW, INK, 7) +
    knitRoll(roundNeck(dir, -1), SNOW, INK, 5)
  );
};
const cap = (k: Kit, dir: RedesignView) => {
  const cutOf = {
    head: "glacelle",
    brow: 63,
    nape: 66,
    top: 42,
    past: dir === "left" ? -7 : -10,
    round: 5,
  } as const;
  return bobbleHat(k, dir, {
    cut: cutOf,
    wool: SNOW,
    ink: INK,
    ribs: 8,
    cuff: { cloth: BRIM, wide: 7 },
    loop: true,
  });
};

/**
 * Glacelle "Snow Globe": a short felt capelet hemmed in white wool, like the
 * snow at a globe's foot, and a knitted cap where the snow lay.
 */
export const GLACELLE: TailoredCostume = {
  onShoulders: true,
  dress: ({ dir }) => ({
    // Over the roots of its fins, which are clear as glass.
    [dir === "up" ? "body" : "shoulder"]: {
      over: (k: Kit) => capelet(k, dir),
    },
    flame: { keep: "", over: (k) => cap(k, dir) },
  }),
};
