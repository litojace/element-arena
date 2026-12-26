import {
  LEGEND_VICTORIES,
  skinVictory,
  type LegendVictory,
} from "./legend-victories";
import { mythicScene, type PlayedScene } from "./mythic-moments";
import { SKIN_ART } from "./skin-art";
import type { PieceSlot } from "./still-piece";

/**
 * The scene a skin brings of its own as its wearer arrives or wins (a
 * Mythical's, mythic-moments/; a Legendary collection's victory,
 * legend-victories/), as a stage that plays it has to know it: how long it
 * is and how much room it takes, like an Entrance or a Victory a fighter
 * wears. A Legendary's landing isn't one: it stays round the fighter's feet.
 *
 * One big scene at a time: the Entrance or Victory the player picked (`worn`)
 * is the scene, and the skin's own stays out. Its small signs stay (its ring,
 * runes, halo and sparks), and with nothing worn in that slot its own plays
 * whole. Everything that draws or makes room for a scene asks here, but for
 * the moving effects, which are told as they begin (`FxContext.sceneOut`).
 */
/** Why a skin's own scene stays out: a picked one plays, or its wearer is in
 *  the Plaza's crowd, past the few whose scenes play (plaza-cosmetics.ts). */
export type SceneOut = "worn" | "crowd";
/** A scene's name in the code: one for all the skins that share it, in
 *  whatever colours (effect-spreads.ts, and its words in the Wardrobe). */
export type OwnSceneId =
  `${"goldmend" | "void"}-own-${PieceSlot}` | `${LegendVictory}-own-victory`;
export interface OwnScene extends PlayedScene {
  id: OwnSceneId;
}

export function ownScene(
  slot: PieceSlot,
  skin?: string | null,
  worn?: string | null,
): OwnScene | undefined {
  if (!skin || worn) return undefined;
  const art = SKIN_ART[skin],
    mythic = mythicScene(slot, art);
  if (mythic)
    return {
      ...mythic,
      id: `${art.goldmend ? "goldmend" : "void"}-own-${slot}`,
    };
  const collection = slot === "victory" ? skinVictory(skin) : undefined;
  if (!collection) return undefined;
  const { length, still, reach, draw } = LEGEND_VICTORIES[collection];
  return {
    id: `${collection}-own-victory`,
    length,
    still,
    reach,
    draw: (under, _front, t, flat, plain) =>
      draw(under, 0, 0, 1, t, flat, plain),
  };
}

/** One skin's scene as an item's id, for its picture (cosmetic-fx-preview.ts). */
export const ownSceneKey = (slot: PieceSlot, skin: string) =>
  `own-${slot}:${skin}`;
/** The scene such an id names, and its slot; undefined for an item's id. */
export function ownSceneOfKey(key: string) {
  const [, slot, skin] = /^own-(entrance|victory):(.+)$/.exec(key) ?? [];
  const own = slot ? ownScene(slot as PieceSlot, skin) : undefined;
  return own && { kind: slot as PieceSlot, own };
}
