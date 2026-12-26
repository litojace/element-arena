/**
 * The browser's own account of its long animation frames (50 ms or more,
 * Chrome's `long-animation-frame` entries): what a slow frame was made of.
 * Read by the frame-rate read-out (main-busy.ts) and the match report
 * (longest-frames.ts). Browsers without the entry type (Safari, Firefox)
 * have none, and pay nothing.
 */

/** What a long animation frame entry holds that we read. */
export interface LongFrame {
  startTime: number;
  duration: number;
  /**
   * How long tasks and the final rendering held the main thread past 50 ms
   * (Chrome's own sum). 0 in a long frame: the page was waiting. Not
   * `duration`, which runs until the frame is drawn and so covers the wait.
   */
  blockingDuration: number;
  /**
   * When style and layout began; 0 when the frame had none. Not
   * `renderStart`: that one covers animation callbacks too, so a game
   * drawing in requestAnimationFrame read as all rendering, no script.
   */
  styleAndLayoutStart: number;
  scripts: readonly {
    startTime: number;
    duration: number;
    /** What started it: "user-callback", "event-listener", "module-script"... */
    invokerType: string;
  }[];
}

/** How long the frame spent in style, layout and paint (ms). */
export function renderedFor(f: LongFrame) {
  return f.styleAndLayoutStart > 0
    ? Math.max(0, f.startTime + f.duration - f.styleAndLayoutStart)
    : 0;
}

/**
 * Hand over each batch of long frames as the browser reports it. Returns
 * undefined where the browser has no such entries.
 */
export function observeLongFrames(
  onFrames: (frames: readonly LongFrame[]) => void,
): { flush(): void; stop(): void } | undefined {
  if (
    typeof PerformanceObserver === "undefined" ||
    !PerformanceObserver.supportedEntryTypes?.includes("long-animation-frame")
  )
    return undefined;
  const observer = new PerformanceObserver((list) =>
    onFrames(list.getEntries() as unknown as LongFrame[]),
  );
  observer.observe({ type: "long-animation-frame" });
  return {
    /** Hand over what the browser has noted but not delivered yet. */
    flush: () => onFrames(observer.takeRecords() as unknown as LongFrame[]),
    stop: () => observer.disconnect(),
  };
}
