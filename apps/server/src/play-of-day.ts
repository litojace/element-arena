import {
  PLAY_OF_DAY,
  playOfDaySchema,
  type PlayOfDay,
} from "../../../packages/shared/src/play-of-day.js";

/**
 * The Plaza's play of the day (migration 20261202160000), asked of the
 * database at most once per PLAY_OF_DAY.refreshMs and only while someone
 * needs it. A failed or empty answer is "none": the wall keeps its own
 * screen. Two calls at once share one request.
 */
export class PlayOfDayFeed {
  private value: PlayOfDay | null = null;
  private at = -Infinity;
  private loading: Promise<PlayOfDay | null> | null = null;
  constructor(
    private load: () => Promise<unknown>,
    private every = PLAY_OF_DAY.refreshMs,
  ) {}
  /** The last answer, without asking. */
  get current() {
    return this.value;
  }
  async get(now = Date.now()): Promise<PlayOfDay | null> {
    if (now - this.at < this.every) return this.value;
    if (this.loading) return this.loading;
    this.loading = (async () => {
      try {
        const parsed = playOfDaySchema.safeParse(await this.load());
        this.value = parsed.success ? parsed.data : null;
      } catch {
        this.value = null;
      }
      this.at = now;
      return this.value;
    })();
    try {
      return await this.loading;
    } finally {
      this.loading = null;
    }
  }
}

/** Whether two answers show the same thing on the wall. */
export const samePlayOfDay = (a: PlayOfDay | null, b: PlayOfDay | null) =>
  JSON.stringify(a) === JSON.stringify(b);
