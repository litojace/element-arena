import { devices, expect, test } from "@playwright/test";
import { openLobby, settle, snap } from "./helpers";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// The iPhone beta on TestFlight, offered once in Safari on an iPhone or
// iPad, in the Lobby (iphone-beta.ts; owner, 3 Dec 2026). Readable whole at
// phone sizes, Join and Not now one size, and never again once answered.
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
  test(`the Lobby offers the iPhone beta once, in Safari on an iPhone (${size.width}x${size.height}${size.island ? " island" : ""})`, async ({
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
      await expect(box.locator("h2")).toHaveText("Play it as an app");
      await expect(box).toContainText("100 places");
      await settle(page);
      expect(await layoutProblems(page, { phone: true })).toEqual([]);
      // Join and Not now: one size, side by side, a finger tall.
      const join = box.locator("#iphone-beta-join"),
        later = box.locator("#iphone-beta-later");
      const [j, l] = [await join.boundingBox(), await later.boundingBox()];
      expect(Math.abs(j!.width - l!.width)).toBeLessThan(2);
      expect(Math.abs(j!.y - l!.y)).toBeLessThan(2);
      expect(j!.height).toBeGreaterThanOrEqual(44);
      await snap(page, info, `iphone-beta-${size.width}x${size.height}`);
      // Join opens the website's short link and closes the box (answered
      // here: the harness has no network).
      await context.route("https://elementarenausa.com/**", (r) =>
        r.fulfill({ contentType: "text/html", body: "iPhone beta" }),
      );
      const opened = page.waitForEvent("popup");
      await join.click();
      expect((await opened).url()).toBe("https://elementarenausa.com/iphone/");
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
  await page.locator("#iphone-beta-later").click();
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  expect(
    await page.evaluate(() => localStorage.getItem("ea-iphone-beta")),
  ).toBe("1");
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
