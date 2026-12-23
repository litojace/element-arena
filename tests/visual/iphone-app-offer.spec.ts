import { devices, expect, test } from "@playwright/test";
import { openLobby, settle, snap } from "./helpers";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// TussleTails for iPhone and iPad, offered once in Safari on an iPhone or
// iPad, in the Lobby (iphone-app-offer.ts). Readable whole at phone sizes,
// Get the app and Not now one size, and never again once answered.
// The game skips it in automated browsers, so this spec says it isn't one.
const SIZES = [
  { width: 667, height: 375, island: false },
  { width: 844, height: 390, island: false },
  { width: 852, height: 393, island: true },
];
const notAutomated = () =>
  Object.defineProperty(Navigator.prototype, "webdriver", {
    get: () => false,
    configurable: true,
  });

for (const size of SIZES)
  test(`the Lobby offers the App Store app once, in Safari on an iPhone (${size.width}x${size.height}${size.island ? " island" : ""})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      ...devices["iPhone 14"],
      viewport: { width: size.width, height: size.height },
    });
    try {
      const page = await context.newPage();
      await page.addInitScript(notAutomated);
      const errors = await openLobby(page);
      if (size.island) await setInsets(page, ISLAND);
      const box = page.locator("dialog[open]");
      await expect(box.locator("h2")).toHaveText("The app is here!");
      await expect(box).toContainText("free on the App Store");
      await settle(page);
      expect(await layoutProblems(page, { phone: true })).toEqual([]);
      // Get the app and Not now: one size, side by side, a finger tall.
      const get = box.locator("#iphone-app-get"),
        later = box.locator("#iphone-app-later");
      const [g, l] = [await get.boundingBox(), await later.boundingBox()];
      expect(Math.abs(g!.width - l!.width)).toBeLessThan(2);
      expect(Math.abs(g!.y - l!.y)).toBeLessThan(2);
      expect(g!.height).toBeGreaterThanOrEqual(44);
      await snap(page, info, `iphone-app-${size.width}x${size.height}`);
      // Get the app opens the website's short link and closes the box (answered
      // here: the harness has no network).
      await context.route("https://tussletails.com/**", (r) =>
        r.fulfill({ contentType: "text/html", body: "App Store" }),
      );
      const opened = page.waitForEvent("popup");
      await get.click();
      expect((await opened).url()).toBe("https://tussletails.com/iphone/");
      await expect(page.locator("dialog[open]")).toHaveCount(0);
      expect(errors).toEqual([]);
      // Answered on this device: a new launch doesn't ask again.
      const again = await context.newPage();
      await again.addInitScript(notAutomated);
      await openLobby(again);
      await expect(again.locator("#lobby-play")).toBeVisible();
      await again.waitForTimeout(800);
      await expect(again.locator("dialog[open]")).toHaveCount(0);
    } finally {
      await context.close();
    }
  });

test("a device that answered the beta's offer is asked once more", async ({
  browser,
}) => {
  const phone = await browser.newContext({
    ...devices["iPhone 14"],
    viewport: { width: 844, height: 390 },
  });
  const page = await phone.newPage();
  await page.addInitScript(notAutomated);
  await page.addInitScript(() => localStorage.setItem("ea-iphone-beta", "1"));
  await openLobby(page);
  await expect(page.locator("dialog[open] #iphone-app-get")).toBeVisible();
  await phone.close();
});

test("Not now closes it for good, and a desktop browser never sees it", async ({
  browser,
}) => {
  const phone = await browser.newContext({
    ...devices["iPhone 14"],
    viewport: { width: 844, height: 390 },
  });
  const page = await phone.newPage();
  await page.addInitScript(notAutomated);
  await openLobby(page);
  await page.locator("#iphone-app-later").click();
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("ea-iphone-app"))).toBe(
    "1",
  );
  await phone.close();
  // A desktop browser, not automated either: nothing.
  const desk = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const p2 = await desk.newPage();
  await p2.addInitScript(notAutomated);
  await openLobby(p2);
  await expect(p2.locator("#lobby-play")).toBeVisible();
  await p2.waitForTimeout(800);
  await expect(p2.locator("dialog[open]")).toHaveCount(0);
  await desk.close();
});
