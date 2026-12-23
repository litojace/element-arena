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
  /** Whether `finish` is under way: nothing to keep smooth, only to be done. */
  hurrying(): boolean;
}

const whenIdle = () =>
  new Promise<void>((run) =>
    typeof requestIdleCallback === "function"
      ? requestIdleCallback(() => run(), { timeout: IDLE_MS })
      : setTimeout(run, 0),
  );
const sleep = (ms: number) => new Promise<void>((run) => setTimeout(run, ms));

export function createQuietQueue(): QuietQueue {
  const jobs: QuietJob[] = [];
  let addedAt = 0;
  /** The work under way, if any; `hurry` stops it waiting between steps. */
  let running: Promise<void> | undefined;
  let hurry = false;
  /** Ends the wait for an idle moment, while there is one. */
  let stopWaiting: (() => void) | undefined;

  const quiet = async () => {
    const left = () => addedAt + QUIET_MS - performance.now();
    while (left() > 0 && !hurry) await sleep(Math.min(left(), 50));
    if (hurry) return;
    // A page still starting up may not be idle for seconds: `finish` ends
    // this wait too.
    await new Promise<void>((go) => {
      stopWaiting = go;
      void whenIdle().then(go);
    });
    stopWaiting = undefined;
  };
  const run = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      await quiet();
      if (!job.wanted()) continue;
      try {
        for (let step = job.steps.next(); !step.done; step = job.steps.next()) {
          await step.value;
          await quiet();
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
      addedAt = performance.now();
      void start();
    },
    async finish() {
      hurry = true;
      stopWaiting?.();
      try {
        await start();
      } finally {
        hurry = false;
      }
    },
    hurrying: () => hurry,
  };
}
