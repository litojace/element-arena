import { stickerById } from "../../../packages/shared/src/stickers.js";

/**
 * Who owns which sticker packs, as the game server knows it: the judge of
 * whether a sticker may be sent (handlers/chat.ts).
 *
 * A pack is never taken back, so an owned one is remembered. One that isn't
 * is asked of the database again, at most once in `againMs`: a chest just
 * opened gives its stickers at once, and a sender without them can't make
 * the server ask at every tap.
 */
export class StickerOwners {
  private known = new Map<string, { packs: Set<string>; askedAt: number }>();

  constructor(
    private options: {
      /** The packs this player owns, by item id. */
      packsOf: (accountId: string) => Promise<string[]>;
      /** The database didn't answer: what it said, for the server's log. */
      failed: (error: string) => void;
      now?: () => number;
      againMs?: number;
      /** Players remembered: the oldest go first. */
      most?: number;
    },
  ) {}

  async owns(accountId: string, sticker: string): Promise<boolean> {
    const item = stickerById(sticker)?.pack.item;
    if (!item) return false;
    const now = this.options.now?.() ?? Date.now();
    const known = this.known.get(accountId);
    if (known?.packs.has(item)) return true;
    if (known && now - known.askedAt < (this.options.againMs ?? 5000))
      return false;
    // Marked as asked before the answer: taps meanwhile don't ask again.
    this.remember(accountId, known?.packs ?? new Set(), now);
    try {
      const packs = new Set(await this.options.packsOf(accountId));
      this.remember(accountId, packs, now);
      return packs.has(item);
    } catch (error) {
      this.options.failed(
        error instanceof Error ? error.message : String(error),
      );
      return false;
    }
  }

  private remember(accountId: string, packs: Set<string>, askedAt: number) {
    this.known.delete(accountId);
    this.known.set(accountId, { packs, askedAt });
    if (this.known.size > (this.options.most ?? 5000))
      this.known.delete(this.known.keys().next().value!);
  }
}
