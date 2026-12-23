/**
 * A closed comic lets its cast and its scenery go. Its champions' drawings are SVG images,
 * and Chromium keeps a small document for each one alive: a comic that held
 * on to them made every later one slower to open (22 Dec 2026: chapter 4's
 * last comic took 30 s after the seven before it, 5 s alone). Its scenery is
 * up to 145 MB decoded, and all the comics' together about 1.5 GB: nothing
 * may hold that for as long as the page lives.
 */
import { expect, test, type CDPSession } from "@playwright/test";
import { openComic, openOver } from "./comic-reading";

test("a closed comic's drawings leave the page", async ({ browser }) => {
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
    await page.locator(".story-comic .sc-skip").press("Enter");
    await expect(page.locator(".story-comic")).toHaveCount(0);
  };
  await close();
  // The game goes on loading behind a first comic: for ten seconds on a busy
  // machine its number goes up and down (99 for a second, then 95).
  const before = await documents(10);
  for (let reading = 0; reading < 3; reading++) {
    await openOver(page, "ch1.goodWhile");
    // Its cast is on several sheets (animation/part-sheet.ts).
    expect(await documents()).toBeGreaterThan(before + 3);
    await close();
  }
  // Now and then one is still there, and gone after the next reading (95 or
  // 96 over eight readings, 23 Dec). One held each time would make three.
  expect(await documents()).toBeLessThanOrEqual(before + 1);
  await context.close();
});

/** How many of the comics' painted pictures are alive, on the page or off it. */
async function picturesHeld(cdp: CDPSession): Promise<number> {
  await cdp.send("HeapProfiler.collectGarbage");
  const image = await cdp.send("Runtime.evaluate", {
    expression: "HTMLImageElement.prototype",
  });
  const { objects } = await cdp.send("Runtime.queryObjects", {
    prototypeObjectId: image.result.objectId!,
  });
  const counted = await cdp.send("Runtime.callFunctionOn", {
    objectId: objects.objectId!,
    functionDeclaration: `function () {
      return this.filter((i) => i.src.includes("/comic/scenery/painted/")).length;
    }`,
    returnByValue: true,
  });
  await cdp.send("Runtime.releaseObject", { objectId: objects.objectId! });
  return counted.result.value;
}

test("closed comics' pictures leave the page", async ({ browser }) => {
  const { page, context } = await openComic(browser, "ch1.opening", "en", {
    width: 667,
    height: 375,
    phone: true,
  });
  const cdp = await context.newCDPSession(page);
  for (const id of ["ch1.opening", "ch1.goodWhile", "ch1.oneNight"]) {
    if (id !== "ch1.opening") await openOver(page, id);
    expect(await picturesHeld(cdp), `${id}, open`).toBeGreaterThan(0);
    await page.locator(".story-comic .sc-skip").press("Enter");
    await expect(page.locator(".story-comic")).toHaveCount(0);
  }
  // (Playwright holds on to the last element it pressed: not the comic's.)
  await page.locator("body").press("Shift");
  await expect.poll(() => picturesHeld(cdp)).toBe(0);
  await context.close();
});
