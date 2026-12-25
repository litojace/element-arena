/** How long a hit rocks a boss's body, in seconds. */
const FLINCH_SECONDS = 0.24;

/** A boss's answer to being hit, from its health alone: one for every boss. */
export class BossHurt {
  private hp = 0;
  private age = Infinity;

  reset(hp: number) {
    this.hp = hp;
    this.age = Infinity;
  }
  /** `hurt`: 1 as a hit lands, gone in FLINCH_SECONDS. */
  sample(hp: number, dt: number) {
    this.age = hp < this.hp && hp > 0 ? 0 : this.age + dt;
    this.hp = hp;
    return { hurt: Math.max(0, 1 - this.age / FLINCH_SECONDS) };
  }
}
