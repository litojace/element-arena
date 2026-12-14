import type { CharacterId } from "@arena/shared";

/**
 * The Goldmend Mythicals (first pass, proposal): each champion in glazed
 * porcelain, cracked in battle and mended with gold, its element's light
 * pouring out through every seam. The data every piece reads, in one place:
 * the element's light (the UI's `--el-*` colours, so an element keeps one
 * colour everywhere; Earth's is lifted a step so it reads as light) and its
 * ultimate's strike. Drawing: modern-goldmend.ts, goldmend-concepts.ts,
 * goldmend-fx.ts.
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
  /** The cracks' gold: a deeper amber, so it reads on a pastel body. */
  amber: "#e0a024",
  /** The cracks' edge: darker than the outline ink, round the amber. */
  crackEdge: "#1f1a2a",
  giltDark: "#a8823a",
} as const;

/**
 * How far a champion's own light and mid colours are lifted toward
 * porcelain (0 keeps them, 1 is white): a pastel, each champion's own tint
 * still showing, so 18 champions never read as one white set (owner, 14 Dec:
 * "chọn C nhạt màu PASTEL 70%", docs/goldmend/redesign/colour-pastel.webp).
 */
export const GLAZE_LIFT = 0.7;

export type StrikeKind =
  | "bolts"
  | "flames"
  | "tide"
  | "prism"
  | "rays"
  | "orbit"
  | "stones"
  | "crescent"
  | "wreath";

/** One ultimate strike per element: the element is what shows. */
export const STRIKE_OF: Record<GoldmendElement, StrikeKind> = {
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
  /**
   * Its accent turned gold, where the accent is a trim and not anatomy
   * (pass 2, docs/goldmend/PROPOSAL.md: Coilemur's tail bands and coil
   * bracers). Not Shadopus: its accent is its eye mask.
   */
  giltAccent?: boolean;
}

/** First pass: one champion per head shape (ears, shell, hood, the widest). */
export const GOLDMEND_LOOK: Partial<Record<CharacterId, GoldmendLook>> = {
  voltkit: {
    element: "electric",
  },
  terradon: {
    element: "earth",
  },
  duskveil: {
    element: "shadow",
  },
  // The widest head (owner, 14 Dec: wings from the back, never the head).
  shadopus: {
    element: "shadow",
  },
  // Backs and wings of their own (goldmend-concepts.ts).
  wombolder: { element: "earth" },
  pangrove: { element: "nature" },
  mossloth: { element: "nature" },
  lumoth: { element: "light" },
  mystowl: { element: "psychic" },
  cindrake: { element: "fire" },
  halcyra: { element: "aura" },
  // Pass 2 (docs/goldmend/PROPOSAL.md): the rest of the 18.
  tidefin: { element: "water" },
  auralynx: { element: "aura" },
  coilemur: { element: "electric", giltAccent: true },
  pyranda: { element: "fire" },
  glacelle: { element: "water" },
  sunbara: { element: "light" },
  astrabun: { element: "psychic" },
};
