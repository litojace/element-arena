/**
 * What startles Fawnfare: the player casting anything (a basic attack, a
 * skill, an ultimate). Read from the fighter itself: a cast always puts one
 * of its clocks forward or spends its meter.
 */
import type { Fighter } from "../../../../../packages/shared/src/index.js";

const clocksOf = (p: Fighter) => [p.basicAt, ...p.cooldowns];

export class CastWatch {
  private clocks: number[];
  private meter: number;

  constructor(private readonly player: Fighter) {
    this.clocks = clocksOf(player);
    this.meter = player.ult ?? 0;
  }

  /** The player has cast since the last time this was asked. */
  cast() {
    const clocks = clocksOf(this.player),
      meter = this.player.ult ?? 0;
    const cast =
      meter < this.meter || clocks.some((at, i) => at > (this.clocks[i] ?? 0));
    this.clocks = clocks;
    this.meter = meter;
    return cast;
  }
}
