import type { RedesignView } from "../../../../champion-redesign/registry";
import type { TailoredLayers, TailorView } from "../../types";
import {
  giwaRoof,
  underEave,
  windChime,
  type GiwaRoof,
} from "../props/giwa-roof";
import { INK } from "./cloth";

/** The roof for a hat, and the wind chime at its left back corner. */
const ROOF: Record<RedesignView, GiwaRoof> = {
  down: {
    eave: [
      [32, 57],
      [100, 70],
      [168, 57],
    ],
    ridge: [
      [64, 31],
      [100, 36],
      [136, 31],
    ],
    columns: 13,
    ink: INK,
  },
  left: {
    eave: [
      [36, 58],
      [98, 69],
      [160, 60],
    ],
    ridge: [
      [74, 48],
      [99, 49],
      [124, 48],
    ],
    columns: 11,
    gable: [99, 29],
    ink: INK,
  },
  up: {
    eave: [
      [32, 62],
      [100, 78],
      [168, 62],
    ],
    ridge: [
      [64, 31],
      [100, 36],
      [136, 31],
    ],
    columns: 13,
    ink: INK,
  },
};
/** How far along the eave the chime hangs; from its right side it is hidden. */
const CHIME: Record<TailorView["facing"], number | null> = {
  down: 0.965,
  left: 0.965,
  right: null,
  up: 0.035,
};
export const roof = ({ dir, facing }: TailorView): TailoredLayers => {
  const hangs = CHIME[facing];
  return {
    flame: {
      over: (k) =>
        (hangs === null
          ? ""
          : windChime(k, underEave(ROOF[dir], hangs), INK, 0.95)) +
        giwaRoof(k, ROOF[dir]),
    },
  };
};
