/**
 * What a player may see of a pack that gives its chapter's end away
 * (stickers.ts `secret`: the finale's, with Fawnfare on it). The rule (23
 * Dec): whoever hasn't finished that chapter never sees it, whoever sends
 * it and whoever owns it. Where a sticker shows, its stand-in emote does
 * (sticker-pictures.ts has no picture for it); where the pack shows as a
 * prize, "A secret" does (pack-words.ts, pack-view.ts).
 */
import {
  stickerById,
  type StickerPack,
} from "../../../../../packages/shared/src/stickers";
import { chapterFinished } from "../finished-chapters";

export const packShown = (pack: StickerPack) =>
  !pack.secret || (!!pack.chapter && chapterFinished(pack.chapter));

/** Whether this player may see this sticker; an unknown id hides nothing. */
export function stickerShown(id: string) {
  const found = stickerById(id);
  return !found || packShown(found.pack);
}
