import { fabric } from "../../fabric";
import { FURS } from "../props/furs";

export const INK = FURS.lumoth.ink;
export const CREAM = fabric("cotton", "#fff3d6", {
    light: "#ffffff",
    deep: "#b9986a",
  }),
  GOLD = fabric("silk", "#f0b23a", { light: "#fff0b0", deep: "#96601a" }),
  /** The lantern's metal: dark enough to stand out on a yellow wing. */
  BRONZE = fabric("silk", "#a85e22", { light: "#ffc27a", deep: "#5a2c10" });
