import type { CosmeticTier } from "../../../../packages/shared/src/cosmetic-tier";

/**
 * The five rarities as materials, for things drawn to be won: wood, blue
 * steel, violet enamel, gold and iridescent crystal. One set for every
 * badge, medal and trophy, so a rarity looks made of the same stuff
 * wherever it stands. Light falls from the top left.
 */
export interface Material {
  hi: string;
  light: string;
  mid: string;
  dark: string;
  deep: string;
}
/** The line round every solid. */
export const INK = "#0d0d0f";
export const MATERIAL: Record<CosmeticTier, Material> = {
  common: {
    hi: "#ffe3b8",
    light: "#e7b577",
    mid: "#c38647",
    dark: "#8a5729",
    deep: "#5b3617",
  },
  rare: {
    hi: "#ffffff",
    light: "#a9dbff",
    mid: "#4d9fe8",
    dark: "#2464a8",
    deep: "#123a68",
  },
  epic: {
    hi: "#fbeeff",
    light: "#d5a3ff",
    mid: "#9d4cea",
    dark: "#6023a8",
    deep: "#36106a",
  },
  legendary: {
    hi: "#fffbe2",
    light: "#ffe07c",
    mid: "#f7b32b",
    dark: "#b76f0b",
    deep: "#6f3d04",
  },
  mythic: {
    hi: "#ffffff",
    light: "#ffd0f3",
    mid: "#c4a8ff",
    dark: "#8a5fd0",
    deep: "#4d2686",
  },
};

/** A material in a color the game already gives (a PvP rank's own). */
export const tinted = (color: string): Material => ({
  hi: `color-mix(in srgb, ${color} 25%, #fff)`,
  light: `color-mix(in srgb, ${color} 65%, #fff)`,
  mid: color,
  dark: `color-mix(in srgb, ${color} 62%, #16161a)`,
  deep: `color-mix(in srgb, ${color} 38%, #16161a)`,
});
/** The stops of a lit face, top left to bottom right. */
export const faceStops = (m: Material) =>
  m === MATERIAL.mythic
    ? `<stop stop-color="#fff"/><stop offset=".35" stop-color="#ffb9ee"/><stop offset=".68" stop-color="#a8c9ff"/><stop offset="1" stop-color="#c77cf0"/>`
    : `<stop stop-color="${m.light}"/><stop offset=".55" stop-color="${m.mid}"/><stop offset="1" stop-color="${m.dark}"/>`;
