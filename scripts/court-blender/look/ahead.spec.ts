/**
 * What fetching the next match's courts ahead costs the Lobby on a weak
 * phone: its frames while eight courts' pictures come (COURTS copies of the
 * made ones, by the same calls as courts/court-ahead.ts), and while nothing
 * comes, by turns. Graphics on Low, the processor held to a quarter.
 *
 *   npx playwright test --config scripts/court-blender/look/playwright.config.ts ahead
 */
import { expect, test } from "@playwright/test";
import { openHub } from "../../../tests/visual/helpers";

const COURTS = 8,
  TURNS = 5,
  WINDOW_MS = 6_000;

test("the Lobby on Low while the courts come", async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 844, height: 390 });
  await page.addInitScript(() => localStorage.setItem("ea-graphics", "low"));
  const urls = new Set<string>();
  page.on("request", (request) => {
    if (/\/courts\/painted\/[^?]+\.webp$/.test(request.url()))
      urls.add(request.url());
  });
  await openHub(page);
  const network = await page.context().newCDPSession(page);
  await network.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  // The hub's own downloads first, the made courts' pictures among them.
  await page.waitForTimeout(20_000);
  expect(urls.size).toBeGreaterThan(0);
  const turns = await page.evaluate(
    async ({ urls, files, TURNS, WINDOW_MS }) => {
      let long: number[] = [];
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) long.push(entry.duration);
      }).observe({ entryTypes: ["longtask"] });
      const frames = async (ms: number) => {
        long = [];
        const gaps: number[] = [];
        const end = performance.now() + ms;
        let last = performance.now();
        while (last < end) {
          await new Promise(requestAnimationFrame);
          const now = performance.now();
          gaps.push(now - last);
          last = now;
        }
        gaps.sort((a, b) => a - b);
        const at = (q: number) =>
          +gaps[Math.floor(q * (gaps.length - 1))].toFixed(1);
        return {
          fps: +((gaps.length * 1000) / ms).toFixed(1),
          median: at(0.5),
          p95: at(0.95),
          longest: at(1),
          longTasks: long.length,
        };
      };
      const out = [];
      for (let turn = 0; turn < TURNS; turn++) {
        const quiet = await frames(WINDOW_MS);
        let bytes = 0,
          ms = 0;
        const began = performance.now();
        const coming = (async () => {
          for (let i = 0; i < files; i++) {
            const response = await fetch(
              `${urls[i % urls.length]}?ahead=${turn}-${i}`,
              { priority: "low", cache: "no-store" },
            );
            bytes += (await response.blob()).size;
          }
          ms = Math.round(performance.now() - began);
        })();
        const fetching = await frames(WINDOW_MS);
        await coming;
        out.push({ quiet, fetching, bytes, ms });
      }
      return out;
    },
    { urls: [...urls], files: COURTS * 6, TURNS, WINDOW_MS },
  );
  for (const turn of turns) console.log(JSON.stringify(turn));
  expect(turns).toHaveLength(TURNS);
});
