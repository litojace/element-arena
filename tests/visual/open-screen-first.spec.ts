import { expect, test } from "@playwright/test";
import { openHub } from "./helpers";

/**
 * What a player opens comes before all that is downloaded for later
 * (art/ahead-line.ts; docs/loading-screens.md, "What is open comes first").
 * The Lobby once sent for the Plaza's 158 pictures at once, and the raids'
 * posters, asked for after them, stayed empty for seconds on a slow line.
 */
const POSTER = /\/raid-splash\/[\w-]+-portrait\.webp/;
/** Files for later: the tiles', the Plaza's, its water's and the courts'. */
const LATER =
  /\/(tile-|plaza-|water-|fishing-guide-|startup-art-)[\w-]+\.webp|\/courts\/painted\//;
/** A slow line: each file for later takes this long (ms). */
const SLOW_MS = 400;

test("the raids' posters come before anything downloaded for later", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 844, height: 390 });
  const later: string[] = [];
  let underWay = 0,
    most = 0;
  await page.route(LATER, async (route) => {
    // (Its address as a module, on the dev server.)
    if (route.request().resourceType() === "script") return route.continue();
    later.push(route.request().url());
    most = Math.max(most, ++underWay);
    await new Promise((done) => setTimeout(done, SLOW_MS));
    await route.continue();
    underWay--;
  });
  // None of the posters is in yet, and they come when the test says.
  const posters = Promise.withResolvers<void>();
  let shown = 0;
  await page.route(POSTER, async (route) => {
    const type = route.request().resourceType();
    if (type === "script") return route.continue();
    if (type === "fetch") return route.abort();
    shown++;
    await posters.promise;
    await route.continue();
  });
  const errors = await openHub(page);
  // The downloads for later are well under way.
  await expect.poll(() => later.length, { timeout: 60_000 }).toBeGreaterThan(5);
  await page.evaluate(() => {
    const tap = (button: string) =>
      document.querySelector<HTMLElement>(button)!.click();
    tap("#lobby-play");
    tap('.play-modes [data-play="raid"]');
  });
  await expect.poll(() => shown, { timeout: 30_000 }).toBeGreaterThan(3);
  // Those already on their way land; then the line is the posters'.
  await page.waitForTimeout(SLOW_MS * 2);
  const before = later.length;
  await page.waitForTimeout(3_000);
  expect(later.slice(before), "asked for ahead of the posters").toEqual([]);
  posters.resolve();
  await expect
    .poll(() => later.length, { message: "the rest goes on", timeout: 30_000 })
    .toBeGreaterThan(before);
  expect(most, "files for later on their way at once").toBeLessThanOrEqual(13);
  expect(errors).toEqual([]);
});
