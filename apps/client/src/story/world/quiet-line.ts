/**
 * Whether the line has gone quiet: nothing has come down it for a while. A
 * wait that ends on this, not on the clock, never gives up on a download
 * that is slow but still coming (at 0.2 Mbps the story's code alone takes 33 s, 2 Jan 2027).
 */

/** What came over the network, not from the browser's own store. */
const cameDown = (entry: PerformanceEntry) =>
  (entry as PerformanceResourceTiming).transferSize > 0;

export interface QuietLine {
  /** Resolves `ms` after the last file came, or after the start. */
  quiet: Promise<void>;
  stop(): void;
}

export function watchLine(ms: number): QuietLine {
  let timer: ReturnType<typeof setTimeout>;
  let observer: PerformanceObserver | undefined;
  const stop = () => {
    clearTimeout(timer);
    observer?.disconnect();
  };
  const quiet = new Promise<void>((done) => {
    const wait = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        stop();
        done();
      }, ms);
    };
    wait();
    // (A browser without it: `ms` from the start.)
    if (typeof PerformanceObserver === "undefined") return;
    observer = new PerformanceObserver((list) => {
      if (list.getEntries().some(cameDown)) wait();
    });
    observer.observe({ type: "resource" });
  });
  return { quiet, stop };
}
