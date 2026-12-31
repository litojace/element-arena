import { fabric } from "../../fabric";
import type { ClosedPaw } from "../../closed-paw";

/** Pangrove's outline in this skin. */
export const INK = "#153132";
/** The shirt, lotus pink. */
export const PINK = fabric("silk", "#ef9dba", {
    light: "#ffe6ee",
    deep: "#a5466f",
  }),
  /** Black silk trousers, as the women of the delta wear with it. */
  TROUSER = fabric("silk", "#2f2b3a", { light: "#7d7793", deep: "#131018" }),
  /** The scarf's white cotton, and its black checks. */
  WHITE = fabric("cotton", "#f6f1e6", { deep: "#77728a" });
export const CHECK = "#1f1c28",
  PEARL = "#fff6ee";
/** Its paw and claws, as its own arms are painted. */
export const PAW: Pick<ClosedPaw, "fur" | "claws"> = {
  fur: { lit: "#dbe2e5", mid: "#bdd0d5", deep: "#7ea9ae", ink: INK },
  claws: "#fbf3dc",
};
/** How far down the head shades shirt and sleeves. */
export const SHADE = [114, 134] as const;
