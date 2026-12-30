import type { AccountChange } from "../../../../packages/shared/src/wearing";

/*
 * The server says "account-changed" after every change to a player's
 * things, this device's own among them, and the app answered each one by
 * loading its whole account again: eight requests for every skin put on
 * (30 Dec 2026). What this device changed itself it knows from the answer.
 */

/** Our own change is told to us within this long. */
export const OWN_NEWS_MS = 6000;
/** After our own changes, load once, when they have stopped. */
export const AFTER_OWN_MS = 1500;

export interface AccountNewsOptions {
  /** Load it all again; "account": only the account itself. */
  refresh(what?: "account"): Promise<void>;
  /** Choices are still on their way to the server. */
  busy(): boolean;
  now?: () => number;
}
export class AccountNews {
  private wore = -Infinity;
  private bought = -Infinity;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private loading: Promise<void> | null = null;
  private again = false;
  /** Only purchases of our own to catch up on: their answers said the rest. */
  private onlyBought = true;
  private readonly now: () => number;
  constructor(private readonly options: AccountNewsOptions) {
    this.now = options.now ?? (() => performance.now());
  }
  /** This device just changed something itself. */
  own(what: AccountChange) {
    if (what === "worn") this.wore = this.now();
    else this.bought = this.now();
  }
  /** "account-changed" came; servers before 2.0 don't say what did. */
  heard(news?: unknown) {
    const what = (news as { what?: AccountChange } | undefined)?.what;
    const recent = (at: number) => this.now() - at < OWN_NEWS_MS;
    const wore = this.options.busy() || recent(this.wore);
    if (what === "worn" && wore) return;
    const mine = recent(this.bought);
    this.onlyBought &&= what === "bought" && mine;
    if (wore || mine) return this.later();
    void this.load();
  }
  private later() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      if (this.options.busy()) this.later();
      else void this.load();
    }, AFTER_OWN_MS);
  }
  /** One load at a time; news during one means one more after it. */
  private load(): Promise<void> {
    clearTimeout(this.timer);
    this.again = !!this.loading;
    return (this.loading ??= (async () => {
      do {
        this.again = false;
        const only = this.onlyBought ? "account" : undefined;
        this.onlyBought = true;
        await this.options.refresh(only);
      } while (this.again);
    })().finally(() => (this.loading = null)));
  }
}
