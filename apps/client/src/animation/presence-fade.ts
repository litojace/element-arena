/**
 * Presence fades: a mark that is on while something holds (a shield, a
 * cast, an ultimate being ready) eases in when it starts and out when it
 * ends, rather than appearing or vanishing in one frame (owner, 16 Dec:
 * blinks fade). The state is one number per mark, 0..1, stepped by the
 * frame's time. tests/unit/presence-fade.test.ts.
 */

/**
 * One frame's step of a presence level toward 1 while `present`, toward 0
 * while not: a full rise takes `riseMs`, a full fall `fallMs` (0 = at once).
 */
export function approach(
  level: number,
  present: boolean,
  dtMs: number,
  riseMs: number,
  fallMs: number,
): number {
  const dt = Math.max(0, dtMs);
  if (present) return riseMs <= 0 ? 1 : Math.min(1, level + dt / riseMs);
  return fallMs <= 0 ? 0 : Math.max(0, level - dt / fallMs);
}

/** A level eased for drawing: a linear step read as an S-curve. */
export const eased = (level: number) => level * level * (3 - 2 * level);

/**
 * Many marks' levels, by key (e.g. `${playerId}:shield`). `step` is called
 * once a frame per key with whether its thing holds now, and returns the
 * eased alpha to draw it at (0: draw nothing). Keys not stepped for a
 * while are dropped by `prune`.
 */
export class PresenceFades {
  private levels = new Map<string, { level: number; at: number }>();

  constructor(
    private riseMs: number,
    private fallMs: number,
  ) {}

  step(key: string, present: boolean, now: number): number {
    const was = this.levels.get(key);
    if (!was && !present) return 0;
    const level = approach(
      was?.level ?? 0,
      present,
      was ? now - was.at : 0,
      this.riseMs,
      this.fallMs,
    );
    // A first frame starts its rise from 0, so it shows at the next.
    if (level <= 0 && !present) this.levels.delete(key);
    else this.levels.set(key, { level, at: now });
    return eased(level);
  }

  /** Gone at once, for what must not linger. */
  forget(key: string) {
    this.levels.delete(key);
  }

  /** Forget marks not stepped since `before` (players who left, etc.). */
  prune(before: number) {
    for (const [key, v] of this.levels)
      if (v.at < before) this.levels.delete(key);
  }

  clear() {
    this.levels.clear();
  }
}
