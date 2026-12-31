import type { RedesignView } from "../../../../champion-redesign/registry";
import { pampas } from "../../props/pampas-grass";
import type { Kit } from "../../types";
import { INK, PLUME, STALK } from "./cloth";

/** Two plumes of pampas grass tucked in by the ear that folds. */
const AT: Record<
  RedesignView,
  { root: readonly [number, number]; way: 1 | -1 }
> = {
  down: { root: [133, 63], way: 1 },
  left: { root: [121, 59], way: 1 },
  up: { root: [67, 63], way: -1 },
};
const COLORS = { ...PLUME, stalk: STALK };
export const hairpin = (dir: RedesignView) => (k: Kit) => {
  const {
    root: [x, y],
    way,
  } = AT[dir];
  const plume = (name: string, by: number, turn: number, size: number) =>
    pampas(k, name, {
      root: [x + by * way, y],
      turn: turn * way,
      size,
      way,
      stalk: 12,
      ink: INK,
      colors: COLORS,
    });
  return plume("plumeb", 5, 34, 0.74) + plume("plumea", 0, 4, 0.9);
};
