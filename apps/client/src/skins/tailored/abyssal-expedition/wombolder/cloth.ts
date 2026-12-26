import { fabric } from "../../fabric";

/** Sand canvas, a leather waistcoat, rope, and the champion's own line. */
export const INK = "#103e27";
export const CANVAS = fabric("cotton", "#d9c493", {
    light: "#fff3d0",
    deep: "#8a7044",
  }),
  LEATHER = fabric("hemp", "#8c5a30", { light: "#dba768", deep: "#452712" }),
  ROPE = fabric("cotton", "#efd9a4", { light: "#fff8e0", deep: "#a07c44" });
export const LAMP = "#ffb648";
/** Its own paw under this skin's tint. */
export const PAW = {
  fur: { lit: "#54cd91", mid: "#32c27b", deep: "#29a065", ink: INK },
  claws: "#efe3bd",
};
