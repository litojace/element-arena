import type { Pt } from "../../../../champion-redesign/kit";
import { NEAR, onStem } from "../../../../champion-redesign/lumoth-antennae";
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
const VANH: Record<RedesignView, WoundBand> = {
  down: {
    outer: [
      [50, 86],
      [48, 72],
      [68, 56],
      [100, 49.6],
      [132, 56],
      [152, 72],
      [150, 86],
    ],
    inner: [
      [55, 88],
      [62, 77],
      [79, 70],
      [100, 67.6],
      [121, 70],
      [138, 77],
      [145, 88],
    ],
    turns: 5,
    tones: GOLD,
    crossed: 3,
  },
  left: {
    outer: [
      [58, 72],
      [62, 58],
      [88, 50],
      [120, 53],
      [146, 70],
      [147, 88],
    ],
    inner: [
      [60, 75],
      [72, 70.6],
      [94, 69],
      [117, 72],
      [135, 81],
      [143, 90],
    ],
    turns: 5,
    tones: GOLD,
  },
  up: {
    outer: [
      [50, 84],
      [47, 69],
      [68, 54],
      [100, 48],
      [132, 54],
      [153, 69],
      [150, 84],
    ],
    inner: [
      [54, 88],
      [64, 80],
      [80, 75],
      [100, 73],
      [120, 75],
      [136, 80],
      [146, 88],
    ],
    turns: 5,
    tones: GOLD,
  },
};
const RED = { lit: "#ff8a4a", base: "#e2302b", deep: "#8f1320" },
  AMBER = { lit: "#ffd45a", base: "#f58a1f", deep: "#a84a0c" };
const mirroredAt = ([x, y]: Pt): Pt => [200 - x, y];
const lanterns = (dir: RedesignView): readonly SilkLantern[] => {
  const near: Pt = onStem(1, dir === "left" ? NEAR : undefined);
  const round = { cord: 7, shape: "round", size: 1, silk: RED } as const,
    garlic = { cord: 7, shape: "garlic", size: 1, silk: AMBER } as const;
  if (dir === "left") return [{ ...round, from: near }];
  // Seen from behind, each stays on its own antenna.
  const [right, left] = dir === "up" ? [garlic, round] : [round, garlic];
  return [
    { ...right, from: near },
    { ...left, from: mirroredAt(near) },
  ];
};

export const headwear = ({ dir }: TailorView): TailoredLayers => ({
  earFar: {
    over: (k) =>
      lanterns(dir)
        .map((one, i) => silkLantern(k, `lantern${i}`, one))
        .join(""),
  },
  flame: { over: (k) => woundCloth(k, "vanh", VANH[dir]) },
});
