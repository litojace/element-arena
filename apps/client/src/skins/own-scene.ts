import { LEGEND_VICTORIES, skinVictory } from "./legend-victories";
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
 * the moving effects, which are told as they begin (`FxContext.sceneWorn`).
 */
export interface OwnScene extends PlayedScene {
  /** Its name in the table of spreads (effect-spreads.ts): one for all the
   *  skins that share the scene, in whatever colours. */
  id: string;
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
