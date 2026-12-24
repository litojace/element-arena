/**
 * A sticker pack as a prize: its picture, or a question mark for a player
 * who may not see it yet (secret-packs.ts). Its words: pack-words.ts.
 */
import type { StickerPack } from "../../../../../packages/shared/src/stickers";
import { packShown } from "./secret-packs";
import { stickerMarkup } from "./sticker-view";

/** The question mark a secret shows, here and on the story's map. */
export const secretPicture = `<span class="sticker-pack is-secret" aria-hidden="true"><b>?</b></span>`;

/** Its four stickers, or a question mark. */
export const packPicture = (pack: StickerPack) =>
  packShown(pack)
    ? `<span class="sticker-pack" aria-hidden="true">${pack.stickers.map((s) => stickerMarkup(s.id)).join("")}</span>`
    : secretPicture;
