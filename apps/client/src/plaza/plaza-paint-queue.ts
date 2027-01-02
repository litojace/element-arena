/**
 * Paints pictures in the page's quiet moments, a small step at a time.
 *
 * A job is an async generator: it does one small piece of painting, yields,
 * and is asked for the next one when there is time again. Keep each step to
 * about one picture (a few ms): a step is one task on the page's thread,
 * and the Plaza misses frames while it runs (one look's parts prepared in
 * one step took 90–170 ms on a slowed CPU, each time you met somebody new
 * on the Dash Track: docs/network-performance.md, "The Plaza round the Dash
 * Track").
 */

/**
 * Who goes first: you, then what somebody waits for now, then what shows
 * nearby, then what may be needed later. "ahead" work only ever takes time the frames
 * leave over: on a phone with none to spare it isn't done.
 */
export const LANES = ["yours", "now", "near", "ahead"] as const;
export type Lane = (typeof LANES)[number];
export type PaintJob = AsyncGenerator<void, void>;
/** When a job's turn comes: its lane, and in that lane the least `away`
 *  (how far from you it shows, Plaza px). */
export interface Turn {
  lane: Lane;
  away: number;
}
interface Queued<Owner> extends Turn {
  owner: Owner;
  job: PaintJob;
  started: boolean;
}

/** One quiet moment: whether it came by itself, and what is left of it. */
export interface QuietMoment {
  /** The wait ran out: the page is busy, this moment is taken from it. */
  forced: boolean;
  left(): number;
}
/** Asks for a quiet moment, within `patience` ms if given. Returns cancel. */
export type WaitForQuiet = (
  run: (moment: QuietMoment) => void,
  patience?: number,
) => () => void;

/**
 * How long work waits for a quiet moment before it takes one (ms); work
 * ahead never takes one. A look is some 25 steps, so on a page with no
 * quiet moment at all it is ready in 2 s where somebody waits for it, in
 * 3 s where it only adds motion, at a step of a few ms each time.
 */
const PATIENCE_MS: Record<Lane, number | undefined> = {
  yours: 60,
  now: 60,
  near: 120,
  ahead: undefined,
};
/** The most one moment may use, and the least (ms). The browser offers up to
 *  50 at a time; all of it, and a step that runs over, is a missed frame. */
const MOST_MS = 8,
  LEAST_MS = 3;
/** Work ahead starts a step only with this much of a moment left. */
const AHEAD_LEAST_MS = 4;
/** Where the browser can't tell (Safari): a pause before each slice. */
const PAUSE_MS = 30,
  AHEAD_PAUSE_MS = 120;
/** How often held work asks again whether it may go. */
const RECHECK_MS = 120;

export const waitForQuiet: WaitForQuiet = (run, patience) => {
  if (typeof requestIdleCallback === "function") {
    const id = requestIdleCallback(
      (d) =>
        run({
          forced: d.didTimeout,
          left: () => Math.max(0, d.timeRemaining()),
        }),
      patience === undefined ? undefined : { timeout: patience },
    );
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(
    () => {
      const start = performance.now();
      run({
        forced: false,
        left: () => Math.max(0, MOST_MS - (performance.now() - start)),
      });
    },
    patience === undefined ? AHEAD_PAUSE_MS : PAUSE_MS,
  );
  return () => clearTimeout(id);
};

export class PaintQueue<Owner extends object> {
  private jobs: Queued<Owner>[] = [];
  private asked: { cancel(): void; lane: Lane } | null = null;
  private recheck: ReturnType<typeof setTimeout> | undefined;
  private busy = false;
  private stopped = false;

  constructor(
    /** Whether a lane waits for something else first (looked at again
     *  every RECHECK_MS while it does). */
    private held: (lane: Lane) => boolean = () => false,
    private quiet: WaitForQuiet = waitForQuiet,
  ) {}

  hold(held: (lane: Lane) => boolean) {
    this.held = held;
  }
  add(owner: Owner, { lane, away }: Turn, job: PaintJob) {
    this.jobs.push({ owner, lane, away, job, started: false });
    this.go();
  }
  /** Asked for again: an owner's work moves up to `lane`, if it waits in a
   *  later one, and is as far `away` as it is now. */
  hurry(owner: Owner, { lane, away }: Turn) {
    for (const j of this.jobs) {
      if (j.owner !== owner) continue;
      if (LANES.indexOf(lane) < LANES.indexOf(j.lane)) j.lane = lane;
      j.away = away;
    }
    this.go();
  }
  /** Nobody wants an owner's work any more. */
  drop(owner: Owner) {
    this.jobs = this.jobs.filter((j) => j.owner !== owner);
  }
  /** Work left to do (tests, and the waits above). */
  get length() {
    return this.jobs.length;
  }
  run() {
    this.stopped = false;
    this.go();
  }
  /** Stop, and forget what is not painted yet. */
  stop() {
    this.stopped = true;
    this.jobs = [];
    this.asked?.cancel();
    this.asked = null;
    clearTimeout(this.recheck);
    this.recheck = undefined;
  }

  /** The job to go on with, of the first lane that may go: the one begun
   *  there, or else the nearest (of two as near, the one asked for first). */
  private first() {
    for (const lane of LANES) {
      const mine = this.jobs.filter((j) => j.lane === lane);
      if (!mine.length || this.held(lane)) continue;
      return (
        mine.find((j) => j.started) ??
        mine.reduce((best, j) => (j.away < best.away ? j : best))
      );
    }
    return undefined;
  }
  /** Ask for a quiet moment for the first job, once. */
  private go() {
    if (this.busy || this.stopped || !this.jobs.length) return;
    const lane = this.first()?.lane;
    if (!lane) {
      this.recheck ??= setTimeout(() => {
        this.recheck = undefined;
        this.go();
      }, RECHECK_MS);
      return;
    }
    if (this.asked) {
      // Work that waits less than what the moment was asked for asks anew.
      if (LANES.indexOf(this.asked.lane) <= LANES.indexOf(lane)) return;
      this.asked.cancel();
    }
    this.asked = {
      lane,
      cancel: this.quiet((moment) => {
        this.asked = null;
        this.busy = true;
        void this.paint(moment).finally(() => {
          this.busy = false;
          this.go();
        });
      }, PATIENCE_MS[lane]),
    };
  }
  /** Steps, until the moment is used up. */
  private async paint(moment: QuietMoment) {
    const start = performance.now(),
      budget = moment.forced
        ? MOST_MS
        : Math.min(MOST_MS, Math.max(LEAST_MS, moment.left() - 1));
    do {
      const j = this.first();
      if (!j || this.stopped) return;
      if (j.lane === "ahead" && moment.left() < AHEAD_LEAST_MS) return;
      j.started = true;
      let done = true;
      try {
        done = !!(await j.job.next()).done;
      } catch (error) {
        // One look that can't be painted keeps its still picture.
        console.warn("plaza: a picture could not be painted", error);
      }
      if (done) this.jobs = this.jobs.filter((other) => other !== j);
    } while (performance.now() - start <= budget);
  }
}
