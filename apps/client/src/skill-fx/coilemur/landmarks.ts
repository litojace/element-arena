import type { Follow } from "../../fx-kits";

/** The tip of Coilemur's tail, where its moves leave from, as it is posed. */
export const tailTip = (at?: Follow) => at?.part?.("tail", 165, 69);
