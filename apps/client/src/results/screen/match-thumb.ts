/** The results come up under a thumb that is still fighting: its last
 *  presses, and the finger it lifts, are not for the buttons there. */

/** No press counts this soon after the results show (ms). */
const SHOWN_MS = 700;
/** Still hammering Attack: presses closer together than this (ms). */
const HAMMER_MS = 400;
/** After this, every press is for the results (ms). */
const AT_MOST_MS = 2000;

export class MatchThumb {
  private last: number;
  private ours = false;

  constructor(private readonly shownAt: number) {
    this.last = shownAt;
  }
  /** A press begins on the results. */
  press(at: number) {
    const shown = at - this.shownAt;
    this.ours =
      shown > AT_MOST_MS || (shown > SHOWN_MS && at - this.last > HAMMER_MS);
    this.last = at;
  }
  /** Is the click that ends it for the results? One press, one click. */
  takeClick(): boolean {
    const ours = this.ours;
    this.ours = false;
    return ours;
  }
}
