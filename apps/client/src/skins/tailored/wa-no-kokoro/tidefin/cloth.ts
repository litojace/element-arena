import { fabric } from "../../fabric";

/** Tidefin's outline in this skin (wa-art.ts), and its paws, for the one drawn anew. */
export const INK = "#3e350b";
export const PAW = {
  lit: "#f4cda8",
  mid: "#e8b98a",
  deep: "#b98a4c",
  ink: INK,
};
/** The streamer's cotton, and the apron's. */
export const CARP = fabric("cotton", "#dd4030", {
    light: "#ff9c78",
    deep: "#7c1420",
  }),
  /** The summer jacket: the sky the streamer swims in. */
  SKY = fabric("cotton", "#8fc8ea", { light: "#e6f7ff", deep: "#3d74a8" }),
  WHITE = fabric("cotton", "#f8f3e6", { light: "#ffffff", deep: "#a59a86" });
export const SCALE = "#ffc07a",
  BAMBOO = { lit: "#fff6cf", base: "#e6c26a", deep: "#94681f" };
export const SHADE = [112, 134] as const;
