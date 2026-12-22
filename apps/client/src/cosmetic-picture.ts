import { LOOK_ITEM_BY_ID } from "../../../packages/shared/src/shop";
import { RAID_COSMETICS } from "../../../packages/shared/src/raid";
import { JOURNEY_ITEM_BY_ID } from "../../../packages/shared/src/journey";
import { stickerPack } from "../../../packages/shared/src/stickers";
import { stickerMarkup } from "./story/stickers/sticker-view";
import { cosmeticTier } from "../../../packages/shared/src/cosmetic-tier";

/**
 * An aura, entrance, frame or victory shows its own effect alone, filling
 * the picture (cosmetic-fx-preview.ts): the Shop's
 * tiles drew a dim figure of the fighter inside it, and the owner asked for
 * the effect on its own (25 Nov 2026); the try-on stage shows it on your
 * fighter. A comic sticker pack shows its four stickers.
 */
export function cosmeticPicture(id: string, stars = 0) {
  const pack = stickerPack(id);
  if (pack)
    return `<span class="sticker-pack" aria-hidden="true">${pack.stickers.map((s) => stickerMarkup(s.id)).join("")}</span>`;
  const item =
    LOOK_ITEM_BY_ID[id] ??
    RAID_COSMETICS[id as keyof typeof RAID_COSMETICS] ??
    JOURNEY_ITEM_BY_ID[id];
  if (!item) return "";
  return `<span class="raid-cosmetic-preview shop-look-preview is-effect-only" data-cosmetic="${id}"${item.slot === "frame" ? ` data-frame-stars="${stars}"` : ""} data-tier="${cosmeticTier(id, stars)}" aria-hidden="true"></span>`;
}
