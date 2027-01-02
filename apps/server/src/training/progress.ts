/*
 * The step each account's unfinished training reached, so a room that closed
 * (an app shut for more than a minute) starts again there. The server keeps
 * it, never the client: what is reached is what its room saw. Only in
 * memory: after a deploy a training starts at its beginning.
 */
const KEPT_MS = 24 * 60 * 60 * 1000;
const MOST = 5000;

export class TrainingProgress {
  private steps = new Map<string, { step: number; at: number }>();
  constructor(private now: () => number = Date.now) {}
  /** The step to start at: 0 for an account it doesn't know. */
  from(account: string) {
    const kept = this.steps.get(account);
    return kept && this.now() - kept.at < KEPT_MS ? kept.step : 0;
  }
  reached(account: string, step: number) {
    // The newest last, so the oldest goes first when it is full.
    this.steps.delete(account);
    this.steps.set(account, { step, at: this.now() });
    if (this.steps.size > MOST)
      this.steps.delete(this.steps.keys().next().value!);
  }
  forget(account: string) {
    this.steps.delete(account);
  }
}
