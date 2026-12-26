import type { RedesignView } from "../../../champion-redesign/registry";
import type { Kit, TailoredCostume } from "../types";
import { button } from "./props/closures";
import { cape, capeCut, coatCut, raincoat } from "./props/raincoat";
import { roundCollar } from "./props/round-collar";
import { rubber } from "./props/rubber";
import { souwester, type Souwester } from "./props/souwester";

const INK = "#0c3440";
const TEAL = rubber("#1fa7a0", "#0e5a62"),
  YELLOW = rubber("#ffd23f", "#b8761a");
const COAT = coatCut({ hem: 156, flare: 34 }),
  CAPE = capeCut({ hem: 136, flare: 43 });
const HAT: Souwester = {
  head: "halcyra",
  cloth: TEAL,
  band: YELLOW,
  brow: 62,
  nape: 72,
  top: 38,
  brim: { out: 9, front: 7, behind: 20 },
};
const coat = (k: Kit, dir: RedesignView) =>
  raincoat(k, dir, {
    cut: COAT,
    cloth: TEAL,
    ink: INK,
    closed: { drawn: button(YELLOW), at: [144] },
  });
const overShoulders = (k: Kit, dir: RedesignView) =>
  cape(k, dir, { cut: CAPE, cloth: TEAL, edge: YELLOW }) +
  roundCollar(k, dir, TEAL);

/** From behind the wings lie over the head: the cape stays under its edge. */
const BELOW_HEAD = "M50 106.4Q100 130.4 150 106.4V180H50Z";

/**
 * Halcyra "Squall Rider": a teal cape coat with yellow buttons, and a sailor's
 * rain hat its crest stands up behind.
 */
export const HALCYRA: TailoredCostume = {
  heldOff: true,
  ownCrest: true,
  onShoulders: true,
  dress: ({ dir }) => {
    return {
      body: { over: (k) => coat(k, dir) },
      // From behind it lies over the roots of the wings.
      ...(dir === "up"
        ? { wings: { over: (k) => k.cut(overShoulders(k, dir), BELOW_HEAD) } }
        : { shoulder: { over: (k) => overShoulders(k, dir) } }),
      flame: { over: (k) => souwester(k, dir, HAT) },
    };
  },
};
