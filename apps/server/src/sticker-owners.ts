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
  private known = new Map<
    string,
    { packs: Promise<ReadonlySet<string>>; askedAt: number }
  >();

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
    // (A second tap while the database answers waits for that answer.)
    const known = this.known.get(accountId);
    if (known && (await known.packs).has(item)) return true;
    if (known && now - known.askedAt < (this.options.againMs ?? 5000))
      return false;
    return (await this.ask(accountId, now)).has(item);
  }

  private ask(accountId: string, askedAt: number) {
    const packs: Promise<ReadonlySet<string>> = this.options
      .packsOf(accountId)
      .then(
        (ids) => new Set(ids),
        (error) => {
          this.options.failed(
            error instanceof Error ? error.message : String(error),
          );
          return new Set<string>();
        },
      );
    this.known.delete(accountId);
    this.known.set(accountId, { packs, askedAt });
    if (this.known.size > (this.options.most ?? 5000))
      this.known.delete(this.known.keys().next().value!);
    return packs;
  }
}
