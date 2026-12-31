import type { AccountChange } from "../../../packages/shared/src/wearing.js";

/**
 * Tells a player's connections that something of theirs changed: the first
 * change at once, further ones within `gapMs` together, once. Buying a set
 * and wearing it is dozens of changes in a second, and each made the server
 * read the player's look again and the app load its whole account again.
 *
 * The last change is always told after it was saved, so nobody is left with
 * an older look.
 */
export class PlayerChanges {
  private readonly waiting = new Map<
    string,
    { more: boolean; what?: AccountChange }
  >();
  constructor(
    private readonly tell: (id: string, what?: AccountChange) => void,
    private readonly gapMs = 1500,
  ) {}
  /** `what` changed; unsaid, anything may have. */
  changed(id: string, what?: AccountChange) {
    const w = this.waiting.get(id);
    if (w) {
      // Two different kinds together: say neither, so everything is read.
      w.what = w.more && w.what !== what ? undefined : what;
      w.more = true;
      return;
    }
    this.wait(id);
    this.tell(id, what);
  }
  private wait(id: string) {
    const timer = setTimeout(() => {
      const w = this.waiting.get(id);
      this.waiting.delete(id);
      if (!w?.more) return;
      this.wait(id);
      this.tell(id, w.what);
    }, this.gapMs);
    timer.unref();
    this.waiting.set(id, { more: false });
  }
}
