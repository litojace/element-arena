import type { RedesignView } from "../../../champion-redesign/registry";
import type { Kit, TailoredCostume } from "../types";
import { button } from "./props/closures";
import { rainBonnet } from "./props/rain-bonnet";
import { cape, capeCut, coatCut, raincoat } from "./props/raincoat";
import { roundCollar } from "./props/round-collar";
import { rubber } from "./props/rubber";

const INK = "#6a2450";
const PINK = rubber("#ffb2d2", "#c05a92"),
  WHITE = rubber("#ffffff", "#c79ab8"),
  ROSE = rubber("#ff8fbe", "#b0447c");
const COAT = coatCut({ hem: 156, flare: 34 }),
  CAPE = capeCut({ hem: 134, flare: 42 });
const coat = (k: Kit, dir: RedesignView) =>
  raincoat(k, dir, {
    cut: COAT,
    cloth: PINK,
    ink: INK,
    edge: ROSE,
    closed: { drawn: button(WHITE), at: [143] },
  });
const overShoulders = (k: Kit, dir: RedesignView) =>
  cape(k, dir, { cut: CAPE, cloth: PINK, edge: ROSE }) +
  roundCollar(k, dir, WHITE);

/**
 * Glacelle "Mizzle": a pink cape coat with its fins free under it, and a rain
 * bonnet tied under the chin.
 */
export const GLACELLE: TailoredCostume = {
  onShoulders: true,
  headdress: true,
  dress: ({ dir }) => {
    const behind = dir === "up";
    return {
      body: {
        over: (k) => coat(k, dir) + (behind ? overShoulders(k, dir) : ""),
      },
      ...(!behind && { shoulder: { over: (k) => overShoulders(k, dir) } }),
      flame: {
        keep: "",
        over: (k) =>
          rainBonnet(k, dir, { head: "glacelle", cloth: PINK, ribbon: ROSE }),
      },
    };
  },
};
