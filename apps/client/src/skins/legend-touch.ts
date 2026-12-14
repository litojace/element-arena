import { CHAMPION_SKIN_BY_ID } from "../../../../packages/shared/src/shop";
import type { TokenShape } from "../battle/fx-tokens";

/**
 * PROTOTYPE (docs/skins/legendary-fx-proposal): a Legendary's touch on what
 * the fighter does in a fight, so its price shows in play and not only on
 * the costume and at its feet. Its skills (1–3) throw a short arc of the
 * collection's own pieces out of the caster (a cast), and its hits a few
 * more where they land (battle/legend-fx.ts), through the effects engine
 * as themed tokens (fx-tokens.ts).
 *
 * An Epic only recolours its skills (SkinArt.skill); a Mythical keeps its
 * Awakening and its signature strike. This sits between: a few pieces,
 * never a new shape for the skill itself. One table, by collection.
 */
export interface LegendTouch {
  /** The piece a cast throws, and the piece a hit throws. */
  cast: TokenShape;
  hit: TokenShape;
  /** Their colours; null: the skin's own skill colour and white (Nova). */
  colors: number[] | null;
}

export const LEGEND_TOUCH: Record<string, LegendTouch> = {
  // Armour light: hex plates of the suit's glow.
  "nova-vanguard": { cast: "hex", hit: "hex", colors: null },
  // Doubloons.
  "sky-pirates": { cast: "coin", hit: "coin", colors: [0xffc93c, 0xf2b02a] },
  // Mai (yellow) and đào (pink) blossoms.
  "hon-viet": {
    cast: "blossom",
    hit: "blossom",
    colors: [0xffd23a, 0xff8fa8],
  },
  // Red, white and blue stars.
  "stars-stripes": {
    cast: "star",
    hit: "star",
    colors: [0xe8434b, 0x5b8cff, 0xffffff],
  },
  // Gold sand glints and lapis.
  "sun-dynasty": { cast: "glint", hit: "glint", colors: [0xffd84a, 0x3a6ad0] },
  // Sakura petals.
  "wa-no-kokoro": { cast: "petal", hit: "petal", colors: [0xffb7c8, 0xffe4ec] },
  // Obang ribbons.
  arirang: {
    cast: "ribbon",
    hit: "ribbon",
    colors: [0x2f5fb8, 0xd8323a, 0xffd23a, 0xf7f4ee],
  },
  // Firecracker paper, red with gold.
  "hua-yun": { cast: "paper", hit: "paper", colors: [0xd8323a, 0xf2c14e] },
  // Papel picado.
  "alma-mexicana": {
    cast: "picado",
    hit: "picado",
    colors: [0xff3a8a, 0xff9a1a, 0x1ab0a8, 0x8a3ad8],
  },
};

/** The touch of the Legendary a fighter wears, if it wears one. */
export function legendTouchOf(
  skin: string | undefined,
): LegendTouch | undefined {
  const item = skin ? CHAMPION_SKIN_BY_ID[skin] : undefined;
  if (!item || item.rarity !== "legendary" || !item.collection)
    return undefined;
  return LEGEND_TOUCH[item.collection];
}
