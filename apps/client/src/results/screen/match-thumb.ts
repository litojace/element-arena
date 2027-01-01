/** The results come up under a thumb that is still fighting: the finger it
 *  lifts, and its last presses, are not for the buttons there. */

/** No press leaves the results this soon after they show (ms). */
const SHOWN_MS = 700;
/** Still hammering Attack: presses closer together than this (ms). */
const HAMMER_MS = 400;
/** After this, every press is for the results (ms). */
const AT_MOST_MS = 2000;

/** What a click on the results is: the end of a press from the match
 *  (`lifted`), a press too soon to be sure of (`early`), or one for them. */
export type Press = "lifted" | "early" | "meant";

export class MatchThumb {
  private last: number;
  private press: Press = "lifted";

  constructor(private readonly shownAt: number) {
    this.last = shownAt;
  }
  /** A press begins on the results. */
  down(at: number) {
    const shown = at - this.shownAt;
    const meant =
      shown > AT_MOST_MS || (shown > SHOWN_MS && at - this.last > HAMMER_MS);
    this.press = meant ? "meant" : "early";
    this.last = at;
  }
  /** The click that ends it. One press, one click. */
  takeClick(): Press {
    const press = this.press;
    this.press = "lifted";
    return press;
  }
}
