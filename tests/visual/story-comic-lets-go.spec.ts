/**
 * A closed comic lets its cast go. Its champions' drawings are SVG images,
 * and Chromium keeps a small document for each one alive: a comic that held
 * on to them made every later one slower to open (22 Dec 2026: chapter 4's
 * last comic took 30 s after the seven before it, 5 s alone).
 */
import { expect, test } from "@playwright/test";
import { openComic, openOver } from "./comic-reading";

test("a closed comic's drawings leave the page", async ({ browser }) => {
  // (Four comics opened: 50 to 85 s in the cloud container beside other runs.)
  test.setTimeout(240_000);
  // (One before it, for what the first comic of all leaves: the game itself.)
  const { page, context } = await openComic(browser, "ch1.opening", "en", {
    width: 667,
    height: 375,
    phone: true,
  });
  const cdp = await context.newCDPSession(page);
  /** The page's documents (an SVG image is one), once their number holds:
   *  a drawing let go is gone some collections later. */
  const documents = async (held = 3) => {
    let seen = Infinity;
    for (let same = 0; same < held;) {
      await page.waitForTimeout(300);
      await cdp.send("HeapProfiler.collectGarbage");
      const { documents: now } = await cdp.send("Memory.getDOMCounters");
      same = now === seen ? same + 1 : 0;
      seen = now;
    }
    return seen;
  };
  const close = async () => {
    // Skip is held; from the keyboard it is one press.
    await page.locator(".story-comic .hs-button").press("Enter");
    await expect(page.locator(".story-comic")).toHaveCount(0);
  };
  await close();
  // The game goes on loading behind a first comic: for ten seconds on a busy
  // machine its number goes up and down (99 for a second, then 95).
  const before = await documents(10);
  let most = 0;
  for (let reading = 0; reading < 3; reading++) {
    // Its cast is on several sheets (animation/part-sheet.ts), which go as
    // soon as their parts are cut from them: counted while it opens.
    let opening = true;
    const opened = openOver(page, "ch1.goodWhile").finally(
      () => (opening = false),
    );
    while (opening) {
      const { documents: now } = await cdp.send("Memory.getDOMCounters");
      most = Math.max(most, now);
      await page.waitForTimeout(30);
    }
    await opened;
    await close();
  }
  // The number does see a cast's drawings come. (Over the three readings: a
  // look every 30 ms can miss a sheet, and one reading alone showed 3 more in
  // 1 of 12, 31 Dec; the three together, 12 more each time.)
  expect(most, "documents while they open").toBeGreaterThan(before + 3);
  // The last comic closed leaves two, in no Image, document or style of ours,
  // and they never add up (92, then 94 after each of ten readings; 95 after
  // another comic, 94 again after this one; 2 Jan 2027). Now and then one more
  // goes only with the next. A comic that holds on to its sheets leaves 16
  // more, all with its first reading (Chromium keeps one document for images
  // of one address): so it is counted from before that one, not after.
  expect(await documents()).toBeLessThanOrEqual(before + 3);
  await context.close();
});
