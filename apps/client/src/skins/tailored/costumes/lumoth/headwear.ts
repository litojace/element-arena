import type { Pt } from "../../../../champion-redesign/kit";
import {
  FAR,
  NEAR,
  onStem,
} from "../../../../champion-redesign/lumoth-antennae";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { silkLantern, type SilkLantern } from "../../props/silk-lantern";
import { woundCloth, type WoundBand } from "../../props/wound-cloth";
import type { TailoredLayers, TailorView } from "../../types";

/**
 * Hội An by lantern light: a khăn vành, the wide wound turban of Huế, its
 * turns laid out in a disk round the head, and a silk lantern on each antenna.
 */
const GOLD = {
  lit: "#ffe58a",
  base: "#f0ae24",
  deep: "#b06a10",
  ink: "#7a430a",
};
/** Its ends lie along the head's own edge, so the ring goes on behind it. */
const VANH: Record<RedesignView, WoundBand> = {
  down: {
    outer: [
      [57.4, 89],
      [50.6, 81],
      [53, 68],
      [71, 57],
      [100, 52],
      [129, 57],
      [147, 68],
      [149.4, 81],
      [142.6, 89],
    ],
    inner: [
      [57, 83.4],
      [60, 78.6],
      [66, 74],
      [80, 69],
      [100, 67],
      [120, 69],
      [134, 74],
      [140, 78.6],
      [143, 83.4],
    ],
    turns: 5,
    tones: GOLD,
    crossed: 4,
  },
  left: {
    outer: [
      [59.4, 69],
      [64, 60],
      [88, 53.4],
      [118, 58],
      [137, 68.6],
      [144.6, 80],
      [143.6, 90],
      [138.2, 98],
    ],
    inner: [
      [59.4, 69],
      [65.6, 72.8],
      [90, 69],
      [113, 72],
      [126, 78.4],
      [133, 85],
      [136.4, 91.4],
      [138.2, 98],
    ],
    turns: 5,
    tones: GOLD,
  },
  // From behind the ring dips to the nape, and the crown shows inside it.
  up: {
    outer: [
      [52.4, 72.4],
      [56, 64],
      [74, 60],
      [100, 60.4],
      [126, 60],
      [144, 64],
      [147.6, 72.4],
    ],
    inner: [
      [52.4, 72.4],
      [57.6, 79.4],
      [75, 84.4],
      [100, 87],
      [125, 84.4],
      [142.4, 79.4],
      [147.6, 72.4],
    ],
    turns: 5,
    tones: GOLD,
  },
};
const RED = { lit: "#ff8a4a", base: "#e2302b", deep: "#8f1320" },
  AMBER = { lit: "#ffd45a", base: "#f58a1f", deep: "#a84a0c" };
const ROUND = { cord: 7, shape: "round", size: 1, silk: RED } as const,
  GARLIC = { cord: 4, shape: "garlic", size: 1, silk: AMBER } as const;
const mirroredAt = ([x, y]: Pt): Pt => [200 - x, y];
interface Hung {
  /** On the far antenna in profile, and so behind them both. */
  behind?: SilkLantern;
  before: readonly SilkLantern[];
}
const lanterns = (dir: RedesignView): Hung => {
  if (dir === "left")
    return {
      behind: { ...GARLIC, from: onStem(1, FAR) },
      before: [{ ...ROUND, from: onStem(1, NEAR) }],
    };
  const tip = onStem(1);
  // Seen from behind, each stays on its own antenna.
  const [right, left] = dir === "up" ? [GARLIC, ROUND] : [ROUND, GARLIC];
  return {
    before: [
      { ...right, from: tip },
      { ...left, from: mirroredAt(tip) },
    ],
  };
};

export const headwear = ({ dir }: TailorView): TailoredLayers => {
  const { behind, before } = lanterns(dir);
  return {
    earFar: {
      ...(behind && { under: (k) => silkLantern(k, "far", behind) }),
      over: (k) =>
        before.map((one, i) => silkLantern(k, `lantern${i}`, one)).join(""),
    },
    flame: { over: (k) => woundCloth(k, "vanh", VANH[dir]) },
  };
};
