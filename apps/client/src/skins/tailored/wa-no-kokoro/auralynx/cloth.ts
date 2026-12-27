import { fabric } from "../../fabric";

/** Auralynx's outline in this skin, and its fur as its own arms have it. */
export const INK = "#181004";
export const FUR = {
  lit: "#ebabac",
  coat: "#eaa66c",
  mid: "#e9a244",
  deep: "#b27c33",
  ink: INK,
};
export const PAD = "#ffe4dc";
/** The bib: red crepe silk, padded. */
export const CREPE = fabric("cotton", "#d3302c", {
    light: "#ff8f76",
    deep: "#7a1020",
  }),
  /** Its frill, a shade deeper. */
  FRILL = fabric("cotton", "#b8242a", { light: "#f47a68", deep: "#650c1c" });
/** Sewn and printed in gold thread. */
export const GOLD = "#ffd05a";
/** The cord round its neck: cream laid round red. */
export const CORD = ["#fff3d6", "#d3302c", INK] as const;
export const BRASS = {
  lit: "#fff6c4",
  base: "#f3b93a",
  deep: "#9a5c14",
} as const;
