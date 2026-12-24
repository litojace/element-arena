/**
 * Who may send a comic sticker (docs/story-stickers.md): the server checks
 * that the sender owns its pack.
 */
import { stickerById } from "../../../packages/shared/src/stickers.js";
import type { OwnedMemory } from "./owned-memory.js";

export class StickerOwners {
  constructor(private packs: OwnedMemory) {}

  async owns(accountId: string, sticker: string): Promise<boolean> {
    const item = stickerById(sticker)?.pack.item;
    return !!item && this.packs.has(accountId, item);
  }
}
