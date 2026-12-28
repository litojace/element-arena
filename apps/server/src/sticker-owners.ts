/**
 * Who may send a comic sticker (docs/story-stickers.md): the server checks
 * that the sender owns its pack.
 */
import { stickerById } from "../../../packages/shared/src/stickers.js";
import type { AccountProvider } from "./accounts.js";
import { OwnedMemory } from "./owned-memory.js";

export class StickerOwners {
  constructor(private packs: OwnedMemory) {}

  async owns(accountId: string, sticker: string): Promise<boolean> {
    const item = stickerById(sticker)?.pack.item;
    return !!item && this.packs.has(accountId, item);
  }
}

/** The owners as the accounts know them; a failed read goes to the log. */
export const stickerOwners = (
  accounts: Pick<AccountProvider, "stickerPacks">,
  log: (event: string, details: { error: string }) => void,
) =>
  new StickerOwners(
    new OwnedMemory({
      ownedBy: (id) => accounts.stickerPacks?.(id) ?? Promise.resolve([]),
      failed: (error) => log("sticker-packs-failed", { error }),
    }),
  );
