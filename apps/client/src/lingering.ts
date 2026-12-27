import { smoothstep } from "./animation/fade-curves";

/**
 * Something live in the fight that is there one frame and gone the next (a
 * flood, a safe ring), kept a moment longer so that it fades and never cuts.
 */
export class Lingering<T> {
  private held?: { it: T; seen: number };
  /** `goes`: how long it takes to be gone (s). */
  constructor(private readonly goes: number) {}

  /**
   * It as it was last there, when that was (`seen`), and how much of it is
   * `left` (1 while it is `now` there), or nothing once it is gone.
   */
  follow(now: T | undefined, time: number) {
    if (now !== undefined) this.held = { it: now, seen: time };
    if (!this.held) return;
    const since = time - this.held.seen;
    // Back in time: another fight, which never had it.
    if (since < 0 || since >= this.goes) {
      this.held = undefined;
      return;
    }
    return { ...this.held, left: 1 - smoothstep(0, this.goes, since) };
  }
}
