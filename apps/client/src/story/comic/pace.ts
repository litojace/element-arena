/**
 * How fast a comic is got ready (comic-stage.ts): at once, for a player who
 * waits for it, or a little at a time in the moments the page has nothing
 * else to do, behind the trail that leads to it (comic-ahead.ts) or the page
 * being read. The work asks here before each small piece; what comes out is
 * the same.
 */

/** The work goes on this long before it lets the page draw, ms: with a
 *  frame's own work beside it, both fit in a frame. */
const QUIET_SLICE_MS = 6;
/** And with a player waiting: their screen still draws and hears a tap. */
const HURRIED_SLICE_MS = 100;

/** The comic isn't wanted any more: the player left before it opened. */
export class ComicDropped extends Error {
  constructor() {
    super("pace: the comic was dropped before it opened");
  }
}

/** A page that is always busy has no idle moments: work behind it takes a
 *  slice after this long all the same, ms. */
const NO_ROOM_MS = 250;
/** …of this length, ms: with so few of them, each may hold up a frame. */
const NO_ROOM_SLICE_MS = 16;
/** …and is a slow phone's after this many of those in a row: one is a hitch. */
const CROWDED_AFTER = 2;

/** The page's next idle moment, or false if it had none; where a browser
 *  doesn't tell (Safari), just after its next frame. */
const idle = () =>
  new Promise<boolean>((go) => {
    if (typeof requestIdleCallback === "function")
      requestIdleCallback(({ didTimeout }) => go(!didTimeout), {
        timeout: NO_ROOM_MS,
      });
    else requestAnimationFrame(() => setTimeout(() => go(true), 0));
  });
const nextTask = () => new Promise<void>((go) => setTimeout(go, 0));

export class Pace {
  private dropped = false;
  /** Slices taken in a row for want of an idle moment. */
  private unasked = 0;
  /** Whether the page once had no idle moments for the work: a slow phone.
   *  It stays so: the room it is then given would hide it. */
  private crowded = false;
  /** When this slice of work ends. */
  private until = 0;
  /** Work done side by side takes turns, or its slices would add up. */
  private turn: Promise<void> = Promise.resolve();
  private fetched: Promise<void> = Promise.resolve();
  private wake!: () => void;
  private woken = new Promise<void>((go) => (this.wake = go));

  private constructor(private hurried: boolean) {
    if (hurried) this.wake();
  }
  /** For a player who waits. */
  static hurried() {
    return new Pace(true);
  }
  /** Behind something that plays, but between hurry() and relax(). */
  static quiet() {
    return new Pace(false);
  }

  /** A player waits for it now. */
  hurry() {
    this.hurried = true;
    this.wake();
  }
  /** They have what they waited for: the rest goes on behind it. */
  relax() {
    if (!this.hurried) return;
    this.hurried = false;
    this.until = 0;
    this.woken = new Promise<void>((go) => (this.wake = go));
  }
  /** Nobody wants it: pause() throws ComicDropped from now on. */
  drop() {
    this.dropped = true;
  }

  /** Before each small piece of the comic's work. */
  async pause() {
    await this.rest();
    if (this.dropped) throw new ComicDropped();
  }
  /** All of `work`, which yields wherever it may pause. */
  async all<T>(work: Generator<void, T>): Promise<T> {
    for (;;) {
      await this.pause();
      const { done, value } = work.next();
      if (done) return value;
    }
  }
  /** Whether a player waits for it. */
  get waitedFor() {
    return this.hurried;
  }
  /** Whether it wants what plays to leave it more room: somebody waits, or
   *  the page has no idle moments. */
  get wantsRoom() {
    return this.hurried || this.crowded;
  }
  /** The same for work others may be waiting for too: never throws. */
  readonly rest = () => (this.turn = this.turn.then(() => this.breathe()));

  /** Fetch and decode a file: behind what plays, one after the other, or
   *  their decoding holds up the page's own pictures. */
  readonly fetch = <T>(load: () => Promise<T>): Promise<T> => {
    const before = this.fetched;
    const job = Promise.race([before, this.woken])
      .then(() => this.pause())
      .then(load);
    this.fetched = job.then(
      () => undefined,
      () => undefined,
    );
    return job;
  };

  /** Whether the page had an idle moment (`room`), when it was waited for. */
  private found(room: boolean | void) {
    this.unasked = room === false ? this.unasked + 1 : 0;
    if (this.unasked >= CROWDED_AFTER) this.crowded = true;
  }

  /** How long the work goes on before it asks again, ms. */
  private slice() {
    if (this.hurried) return HURRIED_SLICE_MS;
    return this.unasked ? NO_ROOM_SLICE_MS : QUIET_SLICE_MS;
  }

  private async breathe() {
    if (performance.now() < this.until) return;
    if (this.hurried) await nextTask();
    else this.found(await Promise.race([idle(), this.woken]));
    this.until = performance.now() + this.slice();
  }
}
