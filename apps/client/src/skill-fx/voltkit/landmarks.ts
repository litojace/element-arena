import type { Follow } from "../../fx-kits";

/** Points of Voltkit's art its moves leave from, as it is posed now. */
export const tailTip = (at?: Follow) => at?.part?.("tail", 168, 84);
export const paw = (at: Follow | undefined, side: "armL" | "armR") =>
  at?.part?.(side, side === "armL" ? 72 : 128, 136);
