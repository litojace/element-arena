import { fabric } from "../../fabric";

/** A theater's red velvet and gold cord, plum behind, and the wraith's line. */
export const INK = "#0a120e";
export const VELVET = fabric("silk", "#c2243a", {
    light: "#ff8078",
    deep: "#5e0d28",
  }),
  PLUM = fabric("cotton", "#5a2a78", { light: "#b98ada", deep: "#2a103f" });
export const GOLD = { lit: "#fff2b4", mid: "#ffcb45", deep: "#a8661a" },
  MASK = { lit: "#ffffff", mid: "#fff3d6", deep: "#c9ab84" };
/** Its own hand under this skin's tint. */
export const FUR = {
  lit: "#6fe0ab",
  mid: "#35c581",
  deep: "#1f8f5e",
  ink: INK,
};
