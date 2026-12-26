/**
 * Long work done a little at a time, so the page that plays meanwhile keeps
 * its frames: a generator does the work and yields wherever it may pause.
 * What comes out is the same however it was sliced.
 */
export type Sliced<T> = Generator<void, T>;

/** All that is left of it, now. */
export function finish<T>(work: Sliced<T>): T {
  for (;;) {
    const { done, value } = work.next();
    if (done) return value;
  }
}

/** The longest a slice goes on past its next pause, ms: with a frame's own
 *  work beside it, both fit in a frame. */
const SLICE_MS = 6;

/** Go on with it for one slice. Whether that was the last. */
export function sliceOf(work: Sliced<unknown>): boolean {
  const until = performance.now() + SLICE_MS;
  while (performance.now() < until) if (work.next().done) return true;
  return false;
}
