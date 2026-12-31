/**
 * What each player owns of one kind of thing (sticker packs, Keepers'
 * notes), read from the database once and remembered. Something they don't
 * have is asked about again, after `againMs` at the soonest: it may have been
 * won since, and tapping what isn't yours never floods the database.
 */
export class OwnedMemory {
  private known = new Map<
    string,
    { items: Promise<ReadonlySet<string>>; askedAt: number }
  >();

  constructor(
    private options: {
      /** What this player owns, by id. */
      ownedBy: (accountId: string) => Promise<readonly string[]>;
      /** The database didn't answer: what it said, for the server's log. */
      failed: (error: string) => void;
      now?: () => number;
      againMs?: number;
      /** Players remembered: the oldest go first. */
      most?: number;
    },
  ) {}

  async has(accountId: string, item: string): Promise<boolean> {
    const now = this.options.now?.() ?? Date.now();
    // (A second tap while the database answers waits for that answer.)
    const known = this.known.get(accountId);
    if (known && (await known.items).has(item)) return true;
    if (known && now - known.askedAt < (this.options.againMs ?? 5000))
      return false;
    return (await this.read(accountId)).has(item);
  }

  /** Everything they own, asked for now. */
  read(accountId: string): Promise<ReadonlySet<string>> {
    const items: Promise<ReadonlySet<string>> = this.options
      .ownedBy(accountId)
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
    this.known.set(accountId, {
      items,
      askedAt: this.options.now?.() ?? Date.now(),
    });
    if (this.known.size > (this.options.most ?? 5000))
      this.known.delete(this.known.keys().next().value!);
    return items;
  }
}
