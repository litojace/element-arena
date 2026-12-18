/**
 * A film-only steadiness for the game's bots (README.md here, "Steady
 * bots"). Hard bots strafe and dodge in short bursts, turning more than
 * 90 degrees up to ten times a second; on film that reads as jerky
 * movement (owner, 18 Dec: "Có thể là tại bot đổi hướng liên tục"). This
 * wraps the game's own bot (apps/server/src/bot.ts, unchanged): every
 * decision passes through, aim, skills, ultimates and dashes alike; only
 * the walking direction is steadied. A turn of more than 90 degrees waits
 * until the fighter has held its heading for COMMIT ticks, and smaller
 * turns ease in.
 */
import type { Input } from "../../../packages/shared/src/index";

/** Ticks a heading is held before the fighter may turn back (0.3 s). */
export const COMMIT = 9;
/** Share of a smaller turn taken each tick. */
const EASE = 0.45;

type Brain = { think(arena: any, me: any): Input; reset(): void };

export class SteadyBrain implements Brain {
  private dir: [number, number] | null = null;
  private held = 0;
  constructor(private readonly inner: Brain) {}
  reset() {
    this.dir = null;
    this.held = 0;
    this.inner.reset();
  }
  think(arena: any, me: any): Input {
    const input = this.inner.think(arena, me);
    const want = Math.hypot(input.dx, input.dy);
    // A dash is a dodge or a gap-closer: real, and taken as the bot wants.
    if (input.dash) {
      this.dir = want ? [input.dx / want, input.dy / want] : null;
      this.held = 0;
      return input;
    }
    // Standing still keeps the heading it had: a stop is no licence to
    // turn straight back.
    if (want < 1e-6) {
      this.held++;
      return input;
    }
    const w: [number, number] = [input.dx / want, input.dy / want];
    if (!this.dir) {
      this.dir = w;
      this.held = 0;
      return input;
    }
    const turn = this.dir[0] * w[0] + this.dir[1] * w[1];
    if (turn < 0 && this.held < COMMIT) {
      // A turn back too soon: keep going the way it was going.
      this.held++;
    } else {
      const k = turn < 0 ? 1 : EASE;
      const x = this.dir[0] + (w[0] - this.dir[0]) * k,
        y = this.dir[1] + (w[1] - this.dir[1]) * k,
        n = Math.hypot(x, y) || 1;
      this.held = turn < 0 ? 0 : this.held + 1;
      this.dir = [x / n, y / n];
    }
    return { ...input, dx: this.dir[0] * want, dy: this.dir[1] * want };
  }
}
