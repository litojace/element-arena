/** What a swipe through the fighters costs a slow phone at Low: the longest
 * task while swiping, and after stopping (README.md). CPU slowed 6 times. */
import { test } from "@playwright/test";
import { openLobby, skipTour } from "../../tests/visual/helpers";
import { openPlayer } from "./player";

test("swipe cost at Low", async ({ browser }) => {
  const page = await openPlayer(browser, "low", { width: 844, height: 390 });
  await skipTour(page);
  await openLobby(page);
  await page.waitForTimeout(3000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
  await page.waitForTimeout(1000);
  const swipes = 10;
  const found = await page.evaluate(async (swipes) => {
    const tasks: { at: number; ms: number }[] = [];
    new PerformanceObserver((list) => {
      for (const e of list.getEntries())
        tasks.push({ at: e.startTime, ms: e.duration });
    }).observe({ entryTypes: ["longtask"] });
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const swiping = performance.now();
    for (let i = 0; i < swipes; i++) {
      document.querySelector<HTMLElement>('[data-lobby-step="1"]')!.click();
      await wait(250);
    }
    const stopped = performance.now();
    await wait(4000);
    const part = (from: number, to: number) => {
      const ms = tasks
        .filter((t) => t.at >= from && t.at < to)
        .map((t) => Math.round(t.ms));
      return {
        longest: Math.max(0, ...ms),
        total: ms.reduce((a, b) => a + b, 0),
        all: ms,
      };
    };
    return {
      swiping: part(swiping, stopped),
      after: part(stopped, Infinity),
    };
  }, swipes);
  console.log(`SWIPE ${JSON.stringify(found)}`);
});
