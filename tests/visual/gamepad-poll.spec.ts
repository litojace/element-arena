import { expect, test, type Page } from "@playwright/test";
import { openLobby } from "./helpers";

/**
 * The menus poll a controller only while one is connected
 * (home-navigation.ts). With none, the poll ran at the screen's refresh on
 * every phone, 60 to 120 wakes a second for nothing (21 Dec 2026).
 */
test.use({
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  isMobile: true,
});

/** Animation-frame requests the controller poll made in `ms`. */
const polls = (page: Page, ms: number) =>
  page.evaluate(async (ms) => {
    const w = window as unknown as { __polls: number };
    w.__polls = 0;
    await new Promise((r) => setTimeout(r, ms));
    return w.__polls;
  }, ms);

test("no controller, no polling; one connected, the menus poll it", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __polls: number; __pad: unknown };
    w.__polls = 0;
    w.__pad = null;
    // Counts the frames home-navigation.ts asks for (by its file).
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => {
      if (/home-navigation\.ts/.test(new Error().stack ?? "")) w.__polls++;
      return raf(cb);
    };
    // A controller only once the test plugs one in.
    Object.defineProperty(navigator, "getGamepads", {
      configurable: true,
      value: () => [w.__pad],
    });
  });
  await openLobby(page);
  expect(await polls(page, 1500)).toBe(0);
  // Plug a controller in: the browser announces it.
  await page.evaluate(() => {
    (window as unknown as { __pad: unknown }).__pad = {
      connected: true,
      mapping: "standard",
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
    };
    window.dispatchEvent(new Event("gamepadconnected"));
  });
  expect(await polls(page, 1500)).toBeGreaterThan(10);
  // Unplugged: it stops again.
  await page.evaluate(() => {
    (window as unknown as { __pad: unknown }).__pad = null;
    window.dispatchEvent(new Event("gamepaddisconnected"));
  });
  await page.waitForTimeout(200);
  expect(await polls(page, 1500)).toBe(0);
});
