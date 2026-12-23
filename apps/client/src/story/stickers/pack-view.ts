/**
 * A sticker pack as a prize: its name, its line, its kind and its picture,
 * or "A secret" for a player who may not see it yet (secret-packs.ts). The
 * one place that decides, for every card, preview and result that shows one.
 */
import type { StickerPack } from "../../../../../packages/shared/src/stickers";
import { t, translated } from "../../i18n";
import { packShown } from "./secret-packs";
import { stickerMarkup } from "./sticker-view";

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

/** Its four stickers, or a question mark. */
export const packPicture = (pack: StickerPack) =>
  packShown(pack)
    ? `<span class="sticker-pack" aria-hidden="true">${pack.stickers.map((s) => stickerMarkup(s.id)).join("")}</span>`
    : `<span class="sticker-pack is-secret" aria-hidden="true"><b>?</b></span>`;
