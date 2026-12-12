import type { CharacterId } from "@arena/shared";

/**
 * The Goldmend Mythicals (first pass, proposal): each champion in glazed
 * porcelain, cracked in battle and mended with gold, its element's light
 * pouring out through every seam. The data every piece reads, in one place:
 * the element's light (the UI's `--el-*` colours, so an element keeps one
 * colour everywhere; Earth's is lifted a step so it reads as light), the glaze its body takes, and the
 * shape of its halo. Drawing: modern-goldmend.ts.
 */
export type GoldmendElement =
  | "electric"
  | "fire"
  | "water"
  | "aura"
  | "light"
  | "psychic"
  | "earth"
  | "shadow"
  | "nature";

/** The element's light (tokens.css `--el-*`) and its white-hot core. */
export const ELEMENT_LIGHT: Record<
  GoldmendElement,
  { light: string; hot: string }
> = {
  electric: { light: "#ffd84a", hot: "#fff6c8" },
  fire: { light: "#ff7a45", hot: "#ffe0c8" },
  water: { light: "#4fb3ff", hot: "#dcf0ff" },
  aura: { light: "#7fe7ff", hot: "#e6fcff" },
  light: { light: "#fff1a8", hot: "#fffdf0" },
  psychic: { light: "#c47dff", hot: "#f2e4ff" },
  earth: { light: "#e0a866", hot: "#ffedd4" },
  shadow: { light: "#8a6bff", hot: "#e6e0ff" },
  nature: { light: "#7fcf6a", hot: "#e8ffe0" },
};

/** The porcelain every Goldmend shares, and the gold that mends it. */
export const GLAZE = {
  white: "#fbfaf6",
  shade: "#d9dde6",
  ink: "#29324a",
  gilt: "#f0d68a",
  giltDark: "#a8823a",
} as const;

export type HaloKind =
  | "bolts"
  | "flames"
  | "tide"
  | "prism"
  | "rays"
  | "orbit"
  | "stones"
  | "crescent"
  | "wreath";

/** One halo shape per element: the element is what shows. */
export const HALO_OF: Record<GoldmendElement, HaloKind> = {
  electric: "bolts",
  fire: "flames",
  water: "tide",
  aura: "prism",
  light: "rays",
  psychic: "orbit",
  earth: "stones",
  shadow: "crescent",
  nature: "wreath",
};

export interface GoldmendLook {
  element: GoldmendElement;
  /** The body's glaze: porcelain with a breath of the element in it. */
  body: { light: string; mid: string };
  /**
   * Where the halo floats: the height of its ring (final art units) and its
   * half-width. A champion whose head ends in a tall tip (Duskveil's hood)
   * wears it round the tip, `through` it.
   */
  halo?: { y: number; r: number; through?: boolean };
}

/** First pass: three champions, one per head shape (ears, shell, hood). */
export const GOLDMEND_LOOK: Partial<Record<CharacterId, GoldmendLook>> = {
  voltkit: {
    element: "electric",
    body: { light: "#ffffff", mid: "#f4eedb" },
  },
  terradon: {
    element: "earth",
    body: { light: "#ffffff", mid: "#efe7da" },
    // Threaded on its porcelain sapling, as Duskveil's is on its hood's tip.
    halo: { y: 36, r: 19, through: true },
  },
  duskveil: {
    element: "shadow",
    body: { light: "#ffffff", mid: "#e9e6f4" },
    halo: { y: 16, r: 17, through: true },
  },
};
