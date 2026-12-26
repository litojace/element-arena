import { fabric } from "../../fabric";

/** Mystowl's outline in this skin. */
export const INK = "#050a10";
/** The kimono: the sky of the seventh night of the seventh month. */
export const NIGHT = fabric("silk", "#1f3a86", {
    light: "#7ea2f4",
    deep: "#0b1540",
  }),
  LILAC = fabric("silk", "#bb97ee", { light: "#f0e0ff", deep: "#6a47a8" }),
  SCARF = fabric("silk", "#ee6a86", { light: "#ffc4cc", deep: "#9a2748" }),
  WHITE = fabric("silk", "#f4f1ff", { light: "#ffffff", deep: "#a19ac8" });
export const GOLD = { lit: "#fff3b8", base: "#f6c945", deep: "#a86f14" },
  RIVER = ["#6d80e2", "#b9b4ff", "#f1edff"] as const;
export const SHADE = [112, 134] as const;
