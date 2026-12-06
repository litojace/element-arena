import { devices, expect, test, type Page } from "@playwright/test";
import { openLobby, settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// The Android test on Google Play, offered once in a browser on an Android
// phone, in the Lobby (android-test.ts; owner, 6 Dec 2026). Readable whole
// at phone sizes and in the longest languages, Join and Not now one size,
// and never again once answered. The game skips it in automated browsers
// and while the tester list is closed (ANDROID_TEST.open), so this spec
// says it isn't one and opens it through the harness switch.
const SIZES = [
  { width: 667, height: 375, island: false },
  { width: 844, height: 390, island: false },
  { width: 852, height: 393, island: true },
];
const asAPlayer = (page: Page) =>
  page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, "webdriver", {
      get: () => false,
      configurable: true,
    });
    (window as { __androidTestOpen?: boolean }).__androidTestOpen = true;
  });
const PHONE = devices["Pixel 7"];

for (const size of SIZES)
  test(`the Lobby offers the Android test once, in a browser on an Android phone (${size.width}x${size.height}${size.island ? " island" : ""})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      ...PHONE,
      viewport: { width: size.width, height: size.height },
    });
    try {
      const page = await context.newPage();
      await asAPlayer(page);
      const errors = await openLobby(page);
      if (size.island) await setInsets(page, ISLAND);
      const box = page.locator("dialog[open]");
      await expect(box.locator("h2")).toHaveText("Test it on Android");
      await expect(box).toContainText("14 days");
      await settle(page);
      expect(await layoutProblems(page, { phone: true })).toEqual([]);
      // Join and Not now: one size, side by side, a finger tall.
      const join = box.locator("#android-test-join"),
        later = box.locator("#android-test-later");
      const [j, l] = [await join.boundingBox(), await later.boundingBox()];
      expect(Math.abs(j!.width - l!.width)).toBeLessThan(2);
      expect(Math.abs(j!.y - l!.y)).toBeLessThan(2);
      expect(j!.height).toBeGreaterThanOrEqual(44);
      await snap(page, info, `android-test-${size.width}x${size.height}`);
      // Join opens the website's short link and closes the box (answered
      // here: the harness has no network).
      await context.route("https://tussletails.com/**", (r) =>
        r.fulfill({ contentType: "text/html", body: "Android test" }),
      );
      const opened = page.waitForEvent("popup");
      await join.click();
      expect((await opened).url()).toBe("https://tussletails.com/android/");
      await expect(page.locator("dialog[open]")).toHaveCount(0);
      expect(errors).toEqual([]);
      // Answered on this device: a new launch doesn't ask again.
      const again = await context.newPage();
      await asAPlayer(again);
      await openLobby(again);
      await expect(again.locator("#lobby-play")).toBeVisible();
      await again.waitForTimeout(800);
      await expect(again.locator("dialog[open]")).toHaveCount(0);
    } finally {
      await context.close();
    }
  });

// The longest languages at the smallest phone: every word whole, the
// Vietnamese marks clear of the box's edge.
for (const lang of ["es", "vi"])
  test(`the Android test reads whole in ${lang} at 667x375`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      ...PHONE,
      viewport: { width: 667, height: 375 },
    });
    try {
      const page = await context.newPage();
      await asAPlayer(page);
      await page.addInitScript((id) => {
        localStorage.setItem("ea-locale", id);
      }, lang);
      const errors = await openLobby(page);
      const box = page.locator("dialog[open]");
      await expect(box.locator("#android-test-join")).toBeVisible();
      await settle(page);
      expect(await layoutProblems(page, { phone: true })).toEqual([]);
      const join = box.locator("#android-test-join"),
        later = box.locator("#android-test-later");
      const [j, l] = [await join.boundingBox(), await later.boundingBox()];
      expect(Math.abs(j!.width - l!.width)).toBeLessThan(2);
      expect(j!.height).toBeGreaterThanOrEqual(44);
      await expectMarksWhole(page, `android-test-${lang}`);
      await snap(page, info, `android-test-${lang}-667x375`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("Not now closes it for good; an iPhone, a desktop and a closed list never see it", async ({
  browser,
}) => {
  const phone = await browser.newContext({
    ...PHONE,
    viewport: { width: 844, height: 390 },
  });
  const page = await phone.newPage();
  await asAPlayer(page);
  await openLobby(page);
  await page.locator("#android-test-later").click();
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  expect(
    await page.evaluate(() => localStorage.getItem("ea-android-test")),
  ).toBe("1");
  await phone.close();
  // The same Android phone while the list is closed (the shipped switch,
  // without the harness's): nothing.
  const closed = await browser.newContext({
    ...PHONE,
    viewport: { width: 844, height: 390 },
  });
  const p0 = await closed.newPage();
  await p0.addInitScript(() =>
    Object.defineProperty(Navigator.prototype, "webdriver", {
      get: () => false,
      configurable: true,
    }),
  );
  await openLobby(p0);
  await expect(p0.locator("#lobby-play")).toBeVisible();
  await p0.waitForTimeout(800);
  await expect(p0.locator("#android-test-join")).toHaveCount(0);
  await closed.close();
  // An iPhone and a desktop browser, not automated either: no Android test.
  for (const options of [
    { ...devices["iPhone 14"], viewport: { width: 844, height: 390 } },
    { viewport: { width: 1440, height: 900 } },
  ]) {
    const context = await browser.newContext(options);
    const p = await context.newPage();
    await asAPlayer(p);
    await openLobby(p);
    await expect(p.locator("#lobby-play")).toBeVisible();
    await p.waitForTimeout(800);
    await expect(p.locator("#android-test-join")).toHaveCount(0);
    await context.close();
  }
});
