/**
 * The ultimates' names on show (battle/ult-callout.ts), and when each goes.
 *
 * Each name goes after its own time on the real clock, never the scene's.
 * The scene's clock moves by the frames' time, which a slow renderer counts
 * short: on CI each name ended up on the page for many seconds and about
 * twenty piled up in one fight (#1415's run, match-flow-budget: the page
 * grew by 100 elements), and a slow phone would show several at once.
 * A frame ends whatever is past its time and places the rest; a timer ends
 * a name even when no frame comes. A caster has one name at a time: a new
 * ultimate replaces the last one's name.
 */

import type { Box } from "./ult-name/spot";

/** What the board needs of a name on show. */
export interface ShownCallout {
  /** How long it shows (ms, real time). */
  readonly lifeMs: number;
  /** Cast by the player watching: it keeps the lowest line. */
  readonly mine: boolean;
  /** Put it over its caster in this frame's view, clear of the names
   * already placed; `now` is the board's clock. */
  place(names: readonly Box[], now: number): void;
  /** Where it stands on the page (CSS px), once placed. */
  box(): Box | null;
  /** Its drawing on the page. */
  readonly element: Element;
  /** Take it off the page. */
  remove(): void;
}

/** Past its time, how long a name waits for a frame before its timer ends it (ms). */
export const CALLOUT_TIMER_SLACK_MS = 250;

interface Entry {
  callout: ShownCallout;
  endsAt: number;
  timer: ReturnType<typeof setTimeout>;
}

export class CalloutBoard {
  /** By caster id. */
  private shown = new Map<string, Entry>();

  constructor(private clock: () => number = () => performance.now()) {}

  /** How many names are on show. */
  get size() {
    return this.shown.size;
  }

  /** Show `callout` over `caster`, in place of that caster's last name. */
  show(caster: string, callout: ShownCallout) {
    this.end(caster);
    const timer = setTimeout(
      () => this.end(caster, callout),
      callout.lifeMs + CALLOUT_TIMER_SLACK_MS,
    );
    this.shown.set(caster, {
      callout,
      endsAt: this.clock() + callout.lifeMs,
      timer,
    });
    this.place();
  }

  /** A frame: end the names past their time, place the others. */
  frame() {
    const now = this.clock();
    for (const [caster, entry] of [...this.shown])
      if (now >= entry.endsAt) this.end(caster);
    this.place();
  }

  /** Place every name, the first in line lowest: yours, then as cast. */
  private place() {
    const now = this.clock(),
      callouts = [...this.shown.values()].map((entry) => entry.callout),
      placed: Box[] = [];
    for (const callout of [
      ...callouts.filter((c) => c.mine),
      ...callouts.filter((c) => !c.mine),
    ]) {
      callout.place(placed, now);
      const box = callout.box();
      if (box) placed.push(box);
    }
  }

  /** End every name (the scene is going). */
  clear() {
    for (const caster of [...this.shown.keys()]) this.end(caster);
  }

  /** End `caster`'s name (only if it is still `only`, for a late timer). */
  private end(caster: string, only?: ShownCallout) {
    const entry = this.shown.get(caster);
    if (!entry || (only && entry.callout !== only)) return;
    clearTimeout(entry.timer);
    this.shown.delete(caster);
    entry.callout.remove();
  }
}
