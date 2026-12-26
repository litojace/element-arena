import { fabric } from "../../fabric";
import { FURS } from "../kit/furs";

/** Scorched leather, ash linen, a stoker's red, and the burner's fire. */
export const INK = "#270608";
export const HIDE = fabric("cotton", "#5a3423", {
    light: "#b98258",
    deep: "#27120f",
  }),
  LINEN = fabric("cotton", "#f5e6cb", { light: "#ffffff", deep: "#a8866c" }),
  SASH = fabric("silk", "#d8452c", { light: "#ffb48a", deep: "#7a1520" }),
  SOOT = fabric("cotton", "#38303c", { light: "#8b7f94", deep: "#171018" });
export const FIRE = { lit: "#fff6c0", mid: "#ffc14a", deep: "#ff7a22" };
export const PAW = { fur: FURS.cindrake };
