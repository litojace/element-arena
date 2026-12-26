import type { Page } from "@playwright/test";

/** Plays the fight on the real clock, 30 ticks a second, until stopped. */
export async function playLive(page: Page) {
  await page.evaluate(() => {
    const w = window as any,
      HZ = 30,
      from = performance.now();
    let played = 0;
    w.__loop = setInterval(() => {
      const due = Math.floor(((performance.now() - from) * HZ) / 1000);
      // A slow machine skips what it missed rather than chase it.
      if (due - played > 5) played = due - 5;
      while (played < due) {
        played++;
        w.__tick();
      }
    }, 1000 / HZ);
  });
}

export const stopLive = (page: Page) =>
  page.evaluate(() => clearInterval((window as any).__loop));

/** Runs in the page before its own code: who asks for frames, how often. */
export function countFrameAsks() {
  const w = window as any,
    ask = window.requestAnimationFrame.bind(window);
  w.__raf = new Map();
  window.requestAnimationFrame = (callback) => {
    const by = (new Error().stack ?? "")
      .split("\n")
      .slice(2, 5)
      .map((line) =>
        line
          .replace(/^.*?\/(src|node_modules|deps)\//, "")
          .replace(/\?[^:]*/, "")
          .trim(),
      )
      .join(" < ");
    w.__raf.set(by, (w.__raf.get(by) ?? 0) + 1);
    return ask(callback);
  };
}
