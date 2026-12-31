import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit, TailoredLayer } from "../../types";
import { onggi, type Onggi } from "../props/onggi";
import { rope } from "../props/straw";
import { INK } from "./cloth";

/**
 * The jar goes home on its back, in the garden that grows there, the snail
 * riding on the lid. Two straw ropes over the shoulders hold it.
 */
const JAR: Partial<Record<RedesignView, Omit<Onggi, "ink">>> = {
  left: { at: [145.6, 144.4], size: 0.86, lean: 5 },
  up: { at: [100, 141], size: 1.04 },
};
const ROPES: Record<RedesignView, readonly (readonly Pt[])[]> = {
  down: [
    [
      [84, 105],
      [80, 114],
      [79, 126],
      [73, 138],
    ],
    [
      [116, 105],
      [120, 114],
      [121, 126],
      [127, 138],
    ],
  ],
  left: [
    [
      [108, 106],
      [112, 114],
      [121, 124],
      [134, 132],
    ],
  ],
  up: [
    [
      [87, 128],
      [81, 118],
      [80, 106],
    ],
    [
      [113, 128],
      [119, 118],
      [120, 106],
    ],
  ],
};
export const ropes = (dir: RedesignView) =>
  ROPES[dir].map((run) => rope(run, 3.2, INK)).join("");
export const jar = (dir: RedesignView): TailoredLayer => {
  const at = JAR[dir];
  return {
    ...(at && {
      over: (k: Kit) =>
        (dir === "up" ? ropes(dir) : "") + onggi(k, { ...at, ink: INK }),
    }),
  };
};
