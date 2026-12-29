/** What each level draws. Everything is there at every level; less of it, less sharp. */
export const LEVELS = {
  High: { ratio: 2, samples: 4, bloom: true, grass: 1, shadow: 2048, plenty: 1 },
  Medium: { ratio: 1.5, samples: 4, bloom: true, grass: 0.62, shadow: 1536, plenty: 0.8 },
  Low: { ratio: 1, samples: 2, bloom: false, grass: 0.34, shadow: 1024, plenty: 0.5 },
} as const;
export type Level = keyof typeof LEVELS;
const ORDER: Level[] = ["High", "Medium", "Low"];

/** Counts frames; steps down when the phone can't keep up. */
export class Quality {
  level: Level = "High";
  /** Off once the player picks a level. */
  auto = true;
  fps = 0;
  private frames = 0;
  private since = 0;
  private slow = 0;

  constructor(private changed: (level: Level) => void) {}

  set(level: Level) {
    this.level = level;
    this.slow = 0;
    this.changed(level);
  }

  /** Auto, then each level in turn. */
  next() {
    const list = ["Auto", ...ORDER] as const,
      at = list.indexOf(this.auto ? "Auto" : this.level),
      to = list[(at + 1) % list.length]!;
    this.auto = to === "Auto";
    this.set(to === "Auto" ? "High" : to);
  }

  /** True when there is a new reading. */
  frame(seconds: number) {
    // A tab that was away is no slow phone.
    if (seconds > 0.5) return false;
    this.frames++;
    this.since += seconds;
    if (this.since < 0.5) return false;
    this.fps = Math.round(this.frames / this.since);
    this.frames = this.since = 0;
    this.slow = this.fps < 50 ? this.slow + 1 : Math.max(0, this.slow - 1);
    const lower = ORDER[ORDER.indexOf(this.level) + 1];
    if (this.auto && this.slow >= 5 && lower) this.set(lower);
    return true;
  }
}
