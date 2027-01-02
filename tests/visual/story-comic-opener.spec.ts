import { expect, test } from "@playwright/test";
import { closeContexts } from "./close-context";
import { openOver } from "./comic-reading";
import { openLobby, skipTour } from "./helpers";

test.afterEach(({ browser }) => closeContexts(browser));

// The Lobby can be up before the module that opens comics for the tests
// (story-dev.ts) has loaded. Asked for then, a comic waits for it: 6 of 36
// tests failed on "reading 'open'" of undefined on a busy machine (31 Dec).
test("a comic asked for before its opener has loaded still opens", async ({
  page,
}) => {
  let letGo = () => {};
  const held = new Promise<void>((resolve) => (letGo = resolve));
  await page.route(/\/story-dev\.ts/, async (route) => {
    await held;
    await route.continue();
  });
  await skipTour(page);
  await openLobby(page);
  expect(await page.evaluate(() => "__storyComic" in window)).toBe(false);
  const opened = openOver(page, "ch1.opening");
  await page.waitForTimeout(500);
  letGo();
  await opened;
});
