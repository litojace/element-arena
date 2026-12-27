import type { ClosedPaw } from "../../closed-paw";
import { fabric } from "../../fabric";

/** Pangrove's outline in this skin. */
export const INK = "#4e2130";
/** The kimono: silk of the palest cherry pink. */
export const PETAL = fabric("silk", "#ffdde7", {
    light: "#ffffff",
    deep: "#c9809c",
  }),
  /** The obi: the green of the first leaves. */
  LEAF = fabric("silk", "#6fae4c", { light: "#cdeb9c", deep: "#2f6432" }),
  /** The scarf over the obi, the lining and the umbrella. */
  RED = fabric("silk", "#d9303a", { light: "#ff8f7c", deep: "#7f1224" });
export const SHADE = [112, 133] as const;
/** The paler paws of this skin. */
export const PAW: Pick<ClosedPaw, "fur" | "claws"> = {
  fur: { lit: "#ecd8d8", mid: "#dcb2bd", deep: "#b57a8f", ink: INK },
  claws: "#fbf3dc",
};
