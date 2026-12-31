import { fabric } from "../../fabric";

/** Voltkit's outline in this skin. */
export const INK = "#143012";
/** Its paws, for the one drawn anew. */
export const PAW = {
  lit: "#f0fbe8",
  mid: "#cfe6c4",
  deep: "#86ad7c",
  ink: INK,
};
export const SHADE = [110, 130] as const;
/** Jacket and trousers: bleached cotton, the trousers' shade kept pale. */
export const WHITE = fabric("cotton", "#f8f5ea", {
    light: "#ffffff",
    deep: "#a39a8c",
  }),
  TROUSER = fabric("cotton", "#f4f0e6", { light: "#ffffff", deep: "#c4bbb2" }),
  /** The open vest over it. */
  NAVY = fabric("cotton", "#2c3a6b", { light: "#8192cf", deep: "#121a3c" }),
  /** The band's three sashes. */
  RED = fabric("silk", "#e2372f", { light: "#ff9d84", deep: "#83141f" }),
  BLUE = fabric("silk", "#2f7fe0", { light: "#a3d3ff", deep: "#153a86" }),
  YELLOW = fabric("silk", "#f8c62f", { light: "#fff3a6", deep: "#a86a12" });
/** The hat: black felt with metal studs. */
export const FELT = fabric("cotton", "#2a2733", {
  light: "#7d7a96",
  deep: "#0d0b14",
});
export const STUD = { lit: "#fff6c4", base: "#f2c23c", ink: "#6d430d" };
export const PAPER = { lit: "#ffffff", base: "#f7f4ea", deep: "#b9b3c4" };
