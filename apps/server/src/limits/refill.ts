/**
 * An allowance that fills up again a little at a time: `burst` at once, then
 * `perMinute` spread over the minute. A player who runs into it waits a
 * second or two, not for the end of a fixed minute.
 */
export class RefillLimits {
  private readonly left = new Map<string, { tokens: number; at: number }>();
  private swept = 0;
  constructor(
    private readonly burst: number,
    private readonly perMinute: number,
  ) {}
  private get perMs() {
    return this.perMinute / 60_000;
  }
  private entry(key: string, now: number) {
    // Forget allowances that are full again now and then.
    if (now - this.swept > 30_000) {
      this.swept = now;
      for (const [id, e] of this.left)
        if (e.tokens + (now - e.at) * this.perMs >= this.burst)
          this.left.delete(id);
    }
    const e = this.left.get(key) ?? { tokens: this.burst, at: now };
    e.tokens = Math.min(this.burst, e.tokens + (now - e.at) * this.perMs);
    e.at = now;
    this.left.set(key, e);
    return e;
  }
  /** Counts one; the milliseconds to wait when there is none left, else 0. */
  take(key: string, now = Date.now()): number {
    const e = this.entry(key, now);
    if (e.tokens < 1) return Math.ceil((1 - e.tokens) / this.perMs);
    e.tokens -= 1;
    return 0;
  }
  /** Counts `amount` more, whatever is left: work already let through. */
  spend(key: string, amount: number, now = Date.now()) {
    const e = this.entry(key, now);
    e.tokens = Math.max(-this.burst, e.tokens - amount);
  }
}
