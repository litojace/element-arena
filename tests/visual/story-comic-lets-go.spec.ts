/**
 * A closed comic lets its cast go. Each champion is some twenty drawings,
 * and Chromium keeps a small document for each SVG image alive: a comic
 * that held on to them made every later one slower to open (22 Dec 2026:
 * chapter 4's last comic took 30 s after the seven before it, 5 s alone).
 */
import { expect, test } from "@playwright/test";
import { openComic } from "./comic-reading";

test("a closed comic's drawings leave the page", async ({ browser }) => {
  const { page, context } = await openComic(browser, "ch1.goodWhile", "en", {
    width: 667,
    height: 375,
    phone: true,
  });
  const cdp = await context.newCDPSession(page);
  /** The page's documents (an SVG image is one) once garbage is gone. */
  const documents = async () => {
    await cdp.send("HeapProfiler.collectGarbage");
    return (await cdp.send("Memory.getDOMCounters")).documents;
  };
  const open = await documents();
  // Skip is held; from the keyboard it is one press.
  await page.locator(".story-comic .sc-skip").press("Enter");
  await expect(page.locator(".story-comic")).toHaveCount(0);
  // Its cast alone is over forty drawings.
  await expect
    .poll(documents, { timeout: 20_000 })
    .toBeLessThanOrEqual(open - 40);
  await context.close();
});
