import { fabric } from "../../fabric";
import { blackSteel } from "../../armor/steel";

/** Storm Revenant's metal, its rune light and its cloth. */
export const STORM = blackSteel("#b48cff", "#f1e8ff");
export const INK = "#0d0a18";
/** The quilted coat under the plate, and the torn cape. */
export const QUILT = fabric("cotton", "#2a2145", {
    light: "#6f5aa8",
    deep: "#0f0a1e",
  }),
  CAPE = fabric("silk", "#51338f", { light: "#a57bea", deep: "#1b0f3a" });
