import { expect, test, type Page } from "@playwright/test";
import {
  hubMenu,
  openHub,
  openPlayModes,
  pushUntilBattle,
  startPractice,
} from "./helpers";

// Android's Back button and back gesture in the app (android-back.ts): the
// harness presses it through the dev build's window.__androidBack, which
// runs the same answer the app's "backButton" listener runs (main.ts).
test.use({
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  isMobile: true,
});

const back = (page: Page) =>
  page.evaluate(() =>
    (
      window as unknown as { __androidBack: () => Promise<string> }
    ).__androidBack(),
  );
const dialogOpen = (page: Page) =>
  page.evaluate(() => !!document.querySelector("dialog[open]"));

test("Back closes what is open, never leaves a match, and leaves only from home", async ({
  page,
}) => {
  const errors = await openHub(page);

  // Home with nothing open: Back sends the app to the background.
  expect(await back(page)).toBe("background");

  // Settings (a dialog) closes, and the game stays.
  await page.locator("#home-settings").click();
  await expect(page.locator("dialog[open]")).toHaveCount(1);
  expect(await back(page)).toBe("dialog");
  await expect.poll(() => dialogOpen(page)).toBe(false);

  // A panel from the rail closes as Escape closes it.
  await hubMenu(page, "fighters");
  await expect(
    page.locator(".ui-panel-host:not([data-ui-parked])"),
  ).toHaveCount(1);
  expect(await back(page)).not.toBe("background");
  await expect(
    page.locator(".ui-panel-host:not([data-ui-parked])"),
  ).toHaveCount(0);

  // The PLAY mode screen closes too, without leaving the game.
  await openPlayModes(page);
  expect(await back(page)).not.toBe("background");
  await expect(page.locator(".play-modes")).toHaveCount(0);
  expect(await back(page)).toBe("background");

  // In a match Back opens Settings (Leave is inside it), and Back again
  // closes it: the fight goes on.
  await page.evaluate(() => (window as any).__room("practice"));
  await startPractice(page);
  await pushUntilBattle(page);
  expect(await back(page)).toBe("escape");
  await expect(page.locator("dialog[open]")).toHaveCount(1);
  expect(await back(page)).toBe("dialog");
  await expect.poll(() => dialogOpen(page)).toBe(false);
  expect(await back(page)).not.toBe("background");
  await expect(page.locator("body")).toHaveClass(/battle-active/);

  expect(errors).toEqual([]);
});
