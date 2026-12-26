import type { RedesignView } from "../../../champion-redesign/registry";
import type { Kit } from "../types";
import { woundCloth, type WoundBand, type WoundTones } from "./wound-cloth";

/**
 * The khăn đóng a man wears with the áo the: a band of silk wound in close
 * turns, crossed over the brow in the letter nhân, open over the crown. It is
 * cut for the round head most 2.0 champions share.
 */
type Edges = Omit<WoundBand, "turns" | "tones">;
const EDGES: Record<RedesignView, Edges> = {
  down: {
    outer: [
      [57.6, 83],
      [54, 76],
      [57.4, 65],
      [74, 55],
      [100, 50.6],
      [126, 55],
      [142.6, 65],
      [146, 76],
      [142.4, 83],
    ],
    inner: [
      [57.8, 80],
      [60.4, 77],
      [67, 73.4],
      [81, 69.6],
      [100, 68],
      [119, 69.6],
      [133, 73.4],
      [139.6, 77],
      [142.2, 80],
    ],
    crossed: 4,
  },
  left: {
    outer: [
      [60.4, 70],
      [64, 59.6],
      [87, 51.6],
      [116, 54.6],
      [135.6, 65],
      [143, 77],
      [142.6, 87],
      [138.4, 96],
    ],
    inner: [
      [60.4, 70],
      [66, 72.6],
      [90, 69],
      [112, 71],
      [126, 77],
      [133.4, 83.4],
      [136.8, 89.6],
      [138.4, 96],
    ],
  },
  up: {
    outer: [
      [54, 71],
      [57.6, 61],
      [75, 54.6],
      [100, 53],
      [125, 54.6],
      [142.4, 61],
      [146, 71],
    ],
    inner: [
      [54, 71],
      [59, 77.4],
      [76, 83.4],
      [100, 86],
      [124, 83.4],
      [141, 77.4],
      [146, 71],
    ],
  },
};
export const khanDong = (k: Kit, dir: RedesignView, tones: WoundTones) =>
  woundCloth(k, "khandong", { ...EDGES[dir], turns: 5, tones });
