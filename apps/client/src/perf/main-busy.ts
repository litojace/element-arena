/**
 * How much of the time went into long frames, for the frame-rate read-out
 * (perf-hud.ts): the share of the last two seconds spent in long animation
 * frames (50 ms or more, Chrome's `long-animation-frame` entries), and how
 * much of that was our script.
 *
 * It tells a slow page's two causes apart on a phone (21 Dec 2026): the
 * owner's Moto G Stylus 2025 ran the Plaza at 20 frames a second at Low. If
 * the main thread is busy most of the time, our code (or the page's style
 * and layout) sets the pace; if it is mostly free while frames still come
 * 50 ms apart, the graphics side does (the browser's GPU process drawing the
 * canvas). Browsers without the entry type (Safari, Firefox) show nothing.
 */

import { observeLongFrames, renderedFor, type LongFrame } from "./long-frames";

export interface MainBusy {
  /** Long frames a second. */
  perSecond: number;
  /** Share of the time in long frames (0-1). */
  busy: number;
  /** Share of the time in their scripts (0-1). */
  script: number;
  /** Share of the time in their rendering (style, layout, paint; 0-1). */
  render: number;
}

/** The last `window` ms of long frames, as shares of that time. */
export function mainBusy(
  frames: readonly LongFrame[],
  now: number,
  window = 2000,
): MainBusy {
  let n = 0,
    busy = 0,
    script = 0,
    render = 0;
  for (const f of frames) {
    if (f.startTime + f.duration < now - window) continue;
    n++;
    busy += f.duration;
    for (const s of f.scripts) script += s.duration;
    render += renderedFor(f);
  }
  const share = (ms: number) => Math.min(1, ms / window);
  return {
    perSecond: (n * 1000) / window,
    busy: share(busy),
    script: share(script),
    render: share(render),
  };
}

/**
 * The read-out's line, e.g. "long frames 64% (js 51%, render 9%)". Named for
 * what it counts: it said "main 3% busy" while every frame took 17–49 ms
 * (the owner's Plaza lap, 25 Dec 2026), which this can't see. Those show in
 * the read-out's p95 lines (perf-hud.ts).
 */
export function mainBusyLine(b: MainBusy) {
  const pc = (x: number) => `${Math.round(x * 100)}%`;
  return `long frames ${pc(b.busy)} (js ${pc(b.script)}, render ${pc(b.render)})`;
}

/**
 * Watch long animation frames while the read-out shows. Returns undefined
 * where the browser has no such entries.
 */
export function watchMainBusy() {
  let frames: LongFrame[] = [];
  const watch = observeLongFrames((more) => frames.push(...more));
  if (!watch) return undefined;
  return {
    line() {
      const now = performance.now();
      frames = frames.filter((f) => f.startTime + f.duration >= now - 2000);
      return mainBusyLine(mainBusy(frames, now));
    },
    stop: watch.stop,
  };
}
