import { expect, test } from "@playwright/test";
import { openLobby, settle, snap } from "./helpers";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// The iPhone app carries its own client, so it can fall behind (1 Dec 2026:
// a 29 Nov app froze on Terradon's new Bedrock Pillar). The server sends the
// App Store's version; when it is newer than the app, the Lobby offers it
// once, with an Update button to the App Store (owner, 1 Dec 2026). When
// the server has skills the app lacks but the store has nothing newer, it
// says an update is on its way (app-outdated.ts). Readable whole at phone
// sizes, over nothing else, and only in the app.
const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 844, height: 390, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];
const STORE = "https://apps.apple.com/app/id6834571864";
/** Capacitor's iOS bridge, as the app's web view has it, at version 1.0. */
const asTheApp = () => {
  (window as any).webkit = {
    messageHandlers: { bridge: { postMessage() {} } },
  };
  (window as any).__appVersion = "1.0";
};
const fire = ([event, data]: [string, unknown]) =>
  (window as any).__sock.fire(event, data);
const newSkills = { abilities: ["static-lance", "a-skill-from-tomorrow"] };

for (const size of SIZES)
  test(`the app offers the App Store's newer version (${size.width}x${size.height}${size.island ? " island" : ""})`, async ({
    page,
  }, info) => {
    await page.setViewportSize(size);
    await page.addInitScript(asTheApp);
    const errors = await openLobby(page);
    if (size.island) await setInsets(page, ISLAND);
    await page.evaluate(fire, ["game-content", newSkills]);
    await page.evaluate(fire, ["app-store", { version: "1.1", url: STORE }]);
    const box = page.locator("dialog[open]");
    await expect(box.locator("h2")).toHaveText("A new version is out");
    await expect(box).toContainText("Element Arena 1.1 is on the App Store");
    await settle(page);
    expect(await layoutProblems(page, { phone: size.phone })).toEqual([]);
    // Update and Later: one size, side by side, a finger tall.
    const update = box.locator("#app-update-store"),
      later = box.locator("#app-update-later");
    const [u, l] = [await update.boundingBox(), await later.boundingBox()];
    expect(u && l).toBeTruthy();
    expect(Math.abs(u!.width - l!.width)).toBeLessThan(2);
    expect(Math.abs(u!.height - l!.height)).toBeLessThan(2);
    expect(Math.abs(u!.y - l!.y)).toBeLessThan(2);
    expect(u!.height).toBeGreaterThanOrEqual(44);
    await snap(page, info, `app-update-${size.width}x${size.height}`);
    // Update opens the game's App Store page and closes the box (answered
    // here: the harness has no network).
    await page
      .context()
      .route("https://apps.apple.com/**", (r) =>
        r.fulfill({ contentType: "text/html", body: "App Store" }),
      );
    const opened = page.waitForEvent("popup");
    await update.click();
    expect((await opened).url()).toContain("apps.apple.com/app/id6834571864");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    // Once a launch: hearing it again (a reconnect) asks no more.
    await page.evaluate(fire, ["app-store", { version: "1.1", url: STORE }]);
    await page.waitForTimeout(300);
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    // The app's own native plugins aren't in a browser standing in for it.
    expect(errors.filter((e) => !/plugin is not implemented/.test(e))).toEqual(
      [],
    );
  });

test("Later closes the offer without leaving the game", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.addInitScript(asTheApp);
  await openLobby(page);
  await page.evaluate(fire, ["game-content", newSkills]);
  await page.evaluate(fire, ["app-store", { version: "1.1", url: STORE }]);
  let popups = 0;
  page.on("popup", () => popups++);
  await page.locator("#app-update-later").click();
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await page.waitForTimeout(300);
  expect(popups).toBe(0);
});

for (const size of [SIZES[0], SIZES[2]])
  test(`with nothing newer on the store, an update is on its way (${size.width}x${size.height})`, async ({
    page,
  }, info) => {
    await page.setViewportSize(size);
    await page.addInitScript(asTheApp);
    await openLobby(page);
    if (size.island) await setInsets(page, ISLAND);
    await page.evaluate(fire, ["game-content", newSkills]);
    // Not before the store has answered.
    await page.waitForTimeout(300);
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    await page.evaluate(fire, ["app-store", { version: null, url: STORE }]);
    const box = page.locator("dialog[open]");
    await expect(box.locator("h2")).toHaveText("An update is on its way");
    await expect(box.locator("#app-update-store")).toHaveCount(0);
    await settle(page);
    expect(await layoutProblems(page, { phone: size.phone })).toEqual([]);
    await snap(page, info, `app-coming-${size.width}x${size.height}`);
  });

test("a browser, or an app that is up to date, says nothing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const errors = await openLobby(page);
  await page.evaluate(fire, ["game-content", newSkills]);
  await page.evaluate(fire, ["app-store", { version: "9.0", url: STORE }]);
  await page.waitForTimeout(300);
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("the app at the store's version says nothing", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.addInitScript(() => {
    (window as any).webkit = {
      messageHandlers: { bridge: { postMessage() {} } },
    };
    (window as any).__appVersion = "1.1";
  });
  await openLobby(page);
  await page.evaluate(fire, ["game-content", { abilities: ["static-lance"] }]);
  await page.evaluate(fire, ["app-store", { version: "1.1", url: STORE }]);
  await page.waitForTimeout(300);
  await expect(page.locator("dialog[open]")).toHaveCount(0);
});
