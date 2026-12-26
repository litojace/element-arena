import { line } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import type { Kit, TailoredCostume } from "../types";
import { wingCaps } from "../wing-caps";
import { button } from "./props/closures";
import { coatCut, raincoat } from "./props/raincoat";
import { roundCollar } from "./props/round-collar";
import { rubber } from "./props/rubber";
import { souwester, type Souwester } from "./props/souwester";

const INK = "#0d1430";
const NAVY = rubber("#27376b", "#121a3c"),
  GOLD = rubber("#f2c14e", "#a8681a");
const COAT = coatCut({ hem: 158, flare: 34 });
/** The cape's two halves, on the wings, so it opens and beats with them. */
const CAPS = {
  cloth: NAVY,
  ink: INK,
  shade: [110, 126],
  edged: (hem: string) =>
    line(hem, NAVY.deep, 5.4) +
    line(hem, NAVY.base, 3.8) +
    line(hem, NAVY.light, 1, 0.6),
} as const;
const HAT: Souwester = {
  head: "mystowl",
  cloth: NAVY,
  band: GOLD,
  brow: 58,
  nape: 70,
  top: 34,
  brim: { out: 9, front: 7, behind: 22 },
};
const coat = (k: Kit, dir: RedesignView) =>
  raincoat(k, dir, {
    cut: COAT,
    cloth: NAVY,
    ink: INK,
    closed: { drawn: button(GOLD), at: [133, 146] },
  }) + roundCollar(k, dir, NAVY);

/**
 * Mystowl "Storm Watcher": a navy cape coat with gold buttons, and a sailor's
 * rain hat, for a long night on the lookout.
 */
export const MYSTOWL: TailoredCostume = {
  heldOff: true,
  dress: ({ dir }) => ({
    wings: { over: wingCaps(dir, CAPS) },
    body: { over: (k) => coat(k, dir) },
    flame: { keep: "", over: (k) => souwester(k, dir, HAT) },
  }),
};
