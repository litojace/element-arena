import { tonesOf } from "../../../../champion-redesign/plush/halcyra";
import { fabric } from "../../fabric";

/** Halcyra's colors in this skin (han-art.ts), for the wings drawn anew. */
export const FEATHERS = tonesOf({
  light: "#e4e0a7",
  mid: "#732fc5",
  dark: "#0a0510",
  glow: "#c9f4ff",
  accent: "#b26ddc",
});
export const INK = "#0a0510";
export const HEAD = FEATHERS.p.mid;
/** The singer's long coat, pale as a clear morning. */
export const SKY = fabric("silk", "#c3dcf7", {
    light: "#f6fbff",
    deep: "#6587bd",
  }),
  /** Its collar, ribbons and sleeve ends. */
  NAVY = fabric("silk", "#35509f", { light: "#93b2f2", deep: "#172453" }),
  WHITE = fabric("silk", "#f8f8f4", { light: "#ffffff", deep: "#a3aebf" });
export const SHADE = [112, 134] as const;
