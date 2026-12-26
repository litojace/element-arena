import type { RedesignView } from "../../../../champion-redesign/registry";
import { sheaf, sickle } from "../../props/harvest";
import type { TailoredLayers, TailorView } from "../../types";

/** The sickle in one paw, the first sheaf of the season in the other. */
type Place = Parameters<typeof sheaf>[1];
const HELD: Record<RedesignView, { sickle: Place; sheaf: Place }> = {
  down: {
    sickle: { at: [143, 164], size: 1.12, turn: 30 },
    sheaf: { at: [47, 157], size: 1.12, turn: -8 },
  },
  left: {
    sickle: { at: [95, 164], size: 1.08, turn: -88 },
    sheaf: { at: [50, 146], size: 1, turn: -10 },
  },
  up: {
    sickle: { at: [56, 164], size: 1.12, turn: -30, over: true },
    sheaf: { at: [153, 157], size: 1.12, turn: 8 },
  },
};
export const harvest = ({ dir }: TailorView): TailoredLayers => {
  const [cuts, carries] =
    dir === "up" ? (["armL", "armR"] as const) : (["armR", "armL"] as const);
  return {
    [cuts]: { under: (k: never) => sickle(k, HELD[dir].sickle) },
    [carries]: { under: (k: never) => sheaf(k, HELD[dir].sheaf) },
  };
};
