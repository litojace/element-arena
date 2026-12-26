/**
 * The Entrance or Victory a skin brings of its own, as the Wardrobe shows it
 * in that slot: where nothing is worn it is what plays, so the "none" choice
 * is it, named and pictured; and a piece picked instead says whose place it
 * takes (skins/own-scene.ts, "One big scene at a time").
 */
import { CHAMPION_SKIN_BY_ID } from "../../../../packages/shared/src/shop";
import type { WornSlot } from "../../../../packages/shared/src/raid";
import { t } from "../i18n";
import { ownScene, ownSceneKey } from "../skins/own-scene";
import { esc } from "../ui/components";

/** What `skin` brings of its own in `slot`; undefined: nothing. */
export function ownSceneIn(slot: WornSlot | "champion", skin?: string | null) {
  if (!skin || (slot !== "entrance" && slot !== "victory")) return undefined;
  const scene = ownScene(slot, skin);
  if (!scene) return undefined;
  return {
    name: t(`fighters.scene.${scene.id}`),
    /** The skin's: it is as rare as what brings it. */
    rarity: CHAMPION_SKIN_BY_ID[skin].rarity,
    /** Its still moment (cosmetic-fx-preview.ts draws it). */
    picture: `<span class="raid-cosmetic-preview shop-look-preview is-effect-only is-scene" data-cosmetic="${ownSceneKey(slot, skin)}" aria-hidden="true"></span>`,
  };
}
export type OwnSceneIn = NonNullable<ReturnType<typeof ownSceneIn>>;

/** Which plays, in words: the skin's own, or the piece shown in its place. */
export const ownSceneNote = ({ name }: OwnSceneIn, replaced: boolean) =>
  `<p class="ui-note fit-own-note">${esc(
    replaced
      ? t("fighters.wardrobe.own.instead", { own: name })
      : t("fighters.wardrobe.own.note"),
  )}</p>`;
