/**
 * A sticker pack as a prize, in words: its name, its line and its kind, or
 * "A secret" for a player who may not see it yet (secret-packs.ts). Apart
 * from its picture (pack-view.ts): every item's name is read through here
 * (cosmetic-names.ts), by visual specs too, which run without Vite and so
 * without the pictures' list.
 */
import type { StickerPack } from "../../../../../packages/shared/src/stickers";
import { t, translated } from "../../i18n";
import { packShown } from "./secret-packs";

export const packName = (pack: StickerPack) =>
  packShown(pack)
    ? translated(`storystickers.pack.${pack.item}`, pack.name)
    : t("storystickers.secret");

export const packText = (pack: StickerPack) =>
  packShown(pack)
    ? translated(`storystickers.pack.${pack.item}.text`, pack.description)
    : t("storystickers.secret.text");

export const packKind = (pack: StickerPack) =>
  packShown(pack) ? t("storystickers.kind") : t("shop.preview.kind.item");
