import type { Follow } from "../../fx-kits";
import type { Pt } from "../../ultimate-fx/lightning";

/** Points of Voltkit's art its moves leave from, as it is posed now. */
export const tailTip = (at?: Follow) => at?.part?.("tail", 168, 84);
/** The paw nearer to what it aims at. */
export function paw(at: Follow | undefined, aim: number): Pt | undefined {
  const reach = (p: Pt) => p.x * Math.cos(aim) + p.y * Math.sin(aim);
  return [at?.part?.("armL", 72, 136), at?.part?.("armR", 128, 136)]
    .filter((p) => !!p)
    .sort((p, q) => reach(q) - reach(p))[0];
}
