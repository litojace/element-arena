/**
 * Work that can wait for a quiet moment, such as painting a look the player
 * has just picked: nothing runs until QUIET_MS after the last job was
 * added, then one short step at a time while the browser is idle. A new job
 * (the next swipe) makes what is left wait again, so a slow phone never
 * stops under a finger.
 */

/** How long after the last job was added the work starts: longer than the
 *  gap between two swipes in a row. */
export const QUIET_MS = 350;
/** The longest a step waits for an idle moment. */
const IDLE_MS = 500;

/** The player's last pick. Queues that share one wait for the same swipe. */
export interface Quiet {
  /** A job was added: the wait starts over. */
  stir(): void;
  /** How long it still has to stay quiet, in ms; 0 or less: long enough. */
  left(): number;
}
export function createQuiet(): Quiet {
  let stirredAt = 0;
  return {
    stir: () => void (stirredAt = performance.now()),
    left: () => stirredAt + QUIET_MS - performance.now(),
  };
}

export interface QuietJob {
  /** What it is, for the log if it fails. */
  name: string;
  /** Asked before it starts: false drops it. */
  wanted: () => boolean;
  /** Its work; a promise it yields is waited for before its next step. */
  steps: Iterator<Promise<void> | void, void>;
}
export interface QuietQueue {
  add(job: QuietJob): void;
  /** Runs every job now, without waiting for quiet; resolves when done. */
  finish(): Promise<void>;
  /** Calls `run` when `finish` asks, at once if it already has: nothing to
   *  keep smooth now, only to be done. Returns what takes `run` back. */
  onHurry(run: () => void): () => void;
}

const whenIdle = () =>
  new Promise<void>((run) =>
    typeof requestIdleCallback === "function"
      ? requestIdleCallback(() => run(), { timeout: IDLE_MS })
      : setTimeout(run, 0),
  );
const sleep = (ms: number) => new Promise<void>((run) => setTimeout(run, ms));

export function createQuietQueue(quiet = createQuiet()): QuietQueue {
  const jobs: QuietJob[] = [];
  /** The work under way, if any; `hurry` stops it waiting between steps. */
  let running: Promise<void> | undefined;
  let hurry = false;
  /** What to end as soon as `finish` asks. */
  const waiting = new Set<() => void>();
  const onHurry = (run: () => void) => {
    if (hurry) run();
    else waiting.add(run);
    return () => void waiting.delete(run);
  };

  const quietMoment = async () => {
    const { left } = quiet;
    do {
      while (left() > 0 && !hurry) await sleep(Math.min(left(), 50));
      if (hurry) return;
      // A page still starting up may not be idle for seconds: `finish` ends
      // this wait too.
      await new Promise<void>((go) => {
        const takeBack = onHurry(go);
        void whenIdle().then(() => (takeBack(), go()));
      });
      // (A swipe may have come during that wait: then it waits again.)
    } while (left() > 0 && !hurry);
  };
  const run = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      await quietMoment();
      if (!job.wanted()) continue;
      try {
        for (let step = job.steps.next(); !step.done; step = job.steps.next()) {
          await step.value;
          await quietMoment();
        }
      } catch (error) {
        // One job that fails never holds up the rest.
        console.error(`Quiet work failed: ${job.name}`, error);
      }
    }
  };
  const start = () => {
    running ??= run().finally(() => {
      running = undefined;
      if (jobs.length) void start();
    });
    return running;
  };
  return {
    add(job) {
      jobs.push(job);
      quiet.stir();
      void start();
    },
    async finish() {
      hurry = true;
      const ended = [...waiting];
      waiting.clear();
      for (const run of ended) run();
      try {
        await start();
      } finally {
        hurry = false;
      }
    },
    onHurry,
  };
}
