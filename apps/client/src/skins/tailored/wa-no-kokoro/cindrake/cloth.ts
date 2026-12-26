import { furOf } from "../../../../champion-redesign/plush/base";
import { fabric } from "../../fabric";

/** Cindrake's coat in this skin (wa-art.ts), for the paws drawn anew. */
export const COAT = furOf(
  {
    light: "#efb8a4",
    mid: "#5167ca",
    dark: "#0e1328",
    glow: "#ffd24d",
    accent: "#151c3a",
  },
  0.3,
);
export const INK = "#0e1328";
/** The festival coat: stout cotton, dyed deep in indigo. */
export const INDIGO = fabric("cotton", "#22347c", {
    light: "#6f8be6",
    deep: "#0c1440",
  }),
  /** Its front band, and the drum's strap. */
  RED = fabric("cotton", "#e2452f", { light: "#ff9c7a", deep: "#7c1420" }),
  /** The bleached cotton wound round the belly, and the trousers. */
  WHITE = fabric("cotton", "#f5f0e6", { light: "#ffffff", deep: "#8f94bb" });
/** The headband's strands. */
export const ROPE = ["#fbf8f0", "#93a3dd", INK] as const;
export const FOAM = "#e6eeff";
export const SHADE = [112, 134] as const;
