import { fabric } from "../../fabric";

/** The pumpkin's rind, its stalk, and the leaves round the neck. */
export const PUMPKIN = {
  ink: "#1a0e24",
  rind: fabric("cotton", "#f0862a", { light: "#ffcd7a", deep: "#99401a" }),
  leaf: fabric("cotton", "#5f9a4a", { light: "#b9dd86", deep: "#2b5230" }),
} as const;
/** A lantern keeper's plum robe, its crimson hem, gold thread. */
export const KEEPER = {
  ink: "#160c1e",
  robe: fabric("silk", "#6a3f80", { light: "#b98fce", deep: "#341a48" }),
  crimson: fabric("silk", "#d8333a", { light: "#ff9080", deep: "#7e1428" }),
  gold: "#f2b84b",
} as const;
