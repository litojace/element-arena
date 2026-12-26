import { HEADS } from "../../champion-redesign/plush/base";
import type { RedesignView } from "../../champion-redesign/registry";

/**
 * The head's outline in each view, `by` wider on both sides: what is tied round
 * the head is cut to it, for it goes on round behind and does not end there.
 */
export const headPast = (dir: RedesignView, by: number) => {
  const wider = 1 + by / 43;
  return HEADS[dir === "left" ? "muzzle" : "front"].replace(
    /(-?[\d.]+) (-?[\d.]+)/g,
    (_, x: string, y: string) => `${+(98 + (+x - 98) * wider).toFixed(1)} ${y}`,
  );
};
