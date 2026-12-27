import { line } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import type { Drape } from "../drape";
import type { Fabric } from "../fabric";
import { hem } from "../folds";
import type { TailorView } from "../types";
import { kimono } from "../wa-no-kokoro/kimono";
import { BLEACHED, BLOSSOM, SHADE } from "./cloth";
import type { Fit } from "./fits";

/**
 * The robe all eighteen wear: a yukata, one layer of dyed cotton crossed left
 * over right, a small quiet print along its hem alone, and a half-width obi.
 */
export interface Yukata {
  dye: Fabric;
  fit: Fit;
  ink: string;
  /** What is printed along the hem (hem-print.ts). */
  printed: (on: Drape, dir: RedesignView, foot: number) => string;
}
export const yukata = ({
  dye,
  fit,
  ink,
  printed,
}: Yukata): ((view: TailorView) => ReturnType<ReturnType<typeof kimono>>) =>
  kimono({
    cloth: dye,
    cut: fit.cut,
    on: fit.on,
    waist: fit.waist,
    foot: fit.foot,
    lining: BLEACHED,
    neck: "#ffffff",
    ink,
    shade: SHADE,
    collar: {
      cloth: dye,
      worked: (lineAt) => line(lineAt(-0.34), BLEACHED, 1.5),
    },
    obi: {
      cloth: BLOSSOM,
      ink,
      from: fit.obi[0],
      to: fit.obi[1],
      woven: (on) =>
        line(on.level((fit.obi[0] + fit.obi[1]) / 2), BLOSSOM.light, 1.6, 0.8),
    },
    dyed: (_, on, dir) => printed(on, dir, fit.foot),
    edged: (on) => hem(on.level(fit.foot - 0.6), dye, dye.base, dye.light, 1.5),
  });
