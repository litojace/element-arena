/** How long (ms) one press keeps trying before it gives up. */
const LONGEST = 1400;
/** Taps kept while an earlier one is still being sent. */
const MOST = 3;

/**
 * Turn mirror's taps, turned into what goes out with each input. A press is
 * sent as a run of basic attacks aimed at the mirror, until the app sees one
 * go off. The server counts runs, so a tap during a run leaves one input
 * between the two: a quick double tap is two steps, never one.
 */
export class TurnMirrorPress {
  private taps = 0;
  private until = 0;
  /** The raider's next basic attack when the press began: it grows when one goes off. */
  private basicAt = 0;
  tap() {
    this.taps = Math.min(MOST, this.taps + 1);
  }
  stop() {
    this.taps = 0;
    this.until = 0;
  }
  /** Whether this input carries the press. `time` is the match's clock. */
  step(now: number, me: { basicAt: number }, time: number) {
    if (now < this.until) {
      const attacked = me.basicAt > this.basicAt && me.basicAt > time;
      if (!attacked && !this.taps) return true;
      this.until = 0;
      return false;
    }
    if (!this.taps) return false;
    this.taps--;
    this.until = now + LONGEST;
    this.basicAt = me.basicAt;
    return true;
  }
}
