import { expect, test } from "@playwright/test";
import { openLobby, settle, snap } from "./helpers";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// The iPhone app carries its own client, so it can fall behind the server
// (1 Dec 2026: a 29 Nov app froze on Terradon's new Bedrock Pillar). When
// the server knows a skill the app doesn't, the Lobby says once that a
// newer version is out (app-outdated.ts): readable whole at phone sizes,
// over nothing else, and only in the app.
const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 844, height: 390, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];
/** Capacitor's iOS bridge, as the app's web view has it. */
const asTheApp = () => {
  (window as any).webkit = {
    messageHandlers: { bridge: { postMessage() {} } },
  };
};
const newer = () =>
  (window as any).__sock.fire("game-content", {
    abilities: ["static-lance", "a-skill-from-tomorrow"],
  });

for (const size of SIZES)
  test(`the app says a newer version is out (${size.width}x${size.height}${size.island ? " island" : ""})`, async ({
    page,
  }, info) => {
    await page.setViewportSize(size);
    await page.addInitScript(asTheApp);
    const errors = await openLobby(page);
    if (size.island) await setInsets(page, ISLAND);
    await page.evaluate(newer);
    const box = page.locator("dialog[open]");
    await expect(box.locator("h2")).toHaveText("A newer version is out");
    await settle(page);
    expect(await layoutProblems(page, { phone: size.phone })).toEqual([]);
    await snap(page, info, `app-outdated-${size.width}x${size.height}`);
    // Once a launch: closing it and hearing it again (a reconnect) asks no more.
    await box.locator("#close-dialog").click();
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    await page.evaluate(newer);
    await page.waitForTimeout(300);
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    // The app's own native plugins aren't in a browser standing in for it.
    expect(errors.filter((e) => !/plugin is not implemented/.test(e))).toEqual(
      [],
    );
  });

test("a browser, or an app that is up to date, says nothing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const errors = await openLobby(page);
  await page.evaluate(newer);
  await page.waitForTimeout(300);
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  expect(errors).toEqual([]);
});
