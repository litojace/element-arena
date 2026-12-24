/**
 * Read the page's sizes when it costs nothing: just after the browser has
 * laid the page out for a frame, before it paints it.
 *
 * A size read in the middle of our own work (`innerWidth`,
 * `getBoundingClientRect`) makes the browser bring styles and layout up to
 * date there and then, and once more for the frame when the HUD is written to
 * after it. A ResizeObserver is called right after the browser's own layout,
 * and newly observing something always calls it once, its size changed or not.
 */
let waiting: (() => void)[] = [];
let observer: ResizeObserver | undefined;

function runWaiting() {
  observer?.disconnect();
  const runs = waiting;
  waiting = [];
  for (const run of runs) run();
}

/**
 * Run `read` once, after the browser's next layout. A page that is not drawn
 * (a hidden tab) runs it when it is drawn again. Without a ResizeObserver it
 * runs at once.
 */
export function afterLayout(read: () => void) {
  if (typeof ResizeObserver === "undefined") {
    read();
    return;
  }
  waiting.push(read);
  if (waiting.length > 1) return;
  observer ??= new ResizeObserver(runWaiting);
  observer.observe(document.documentElement);
}
