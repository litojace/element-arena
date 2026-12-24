import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "./helpers";

// The battle reads the page's size after the browser's layout, not in the
// middle of its frame (after-layout.ts). A size that changes must still reach
// it at once: a phone turned, Safari's bar sliding away, an iPad's split view,
// a keyboard opening.

/** What tells the game of a new size; `quiet` holds all of it back. */
const NEWS = ["resize", "orientationchange"];
/** Frames the battle may take to have a new size: as before the change. */
const AT_ONCE = 4;

async function duel(page: Page, size: { width: number; height: number }) {
  await page.setViewportSize(size);
  await page.addInitScript((news) => {
    const hold = (event: Event) => {
      if ((window as any).__quiet) event.stopImmediatePropagation();
    };
    for (const name of news) {
      window.addEventListener(name, hold, true);
      window.visualViewport?.addEventListener(name, hold, true);
    }
  }, NEWS);
  await exposeBattleGame(page, "__sizedGame");
  const errors = await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  // The game's own copy of the module: the one it has loaded.
  await page.evaluate(async () => {
    const loaded = performance
      .getEntriesByType("resource")
      .find((entry) => /\/viewport-size\.ts(\?|$)/.test(entry.name));
    if (!loaded) throw new Error("the battle never loaded viewport-size.ts");
    (window as any).__size = await import(loaded.name);
  });
  return errors;
}

/** What the battle believes, against what the page is. */
const sizes = (page: Page) =>
  page.evaluate(() => {
    const w = window as any,
      { scale } = w.__sizedGame,
      canvas = scale.canvas.getBoundingClientRect(),
      hold = document.getElementById("game")!,
      whole = (n: number) => Math.round(n);
    const { width, height } = w.__size.viewportSize();
    return {
      believed: {
        window: [width, height],
        canvas: [
          whole(scale.width * scale.zoom),
          whole(scale.height * scale.zoom),
        ],
        // Where a tap or the mouse lands.
        at: [whole(scale.canvasBounds.x), whole(scale.canvasBounds.y)],
      },
      real: {
        window: [innerWidth, innerHeight],
        canvas: [hold.clientWidth, hold.clientHeight],
        at: [whole(canvas.x), whole(canvas.y)],
      },
    };
  });
const frames = (page: Page, n: number) =>
  page.evaluate(
    (n) =>
      new Promise<void>((done) => {
        const next = () => (n-- > 0 ? requestAnimationFrame(next) : done());
        next();
      }),
    n,
  );

for (const [what, from, to] of [
  ["a turned phone", [844, 390], [390, 844]],
  ["a phone turned back", [390, 844], [844, 390]],
  ["Safari's bar sliding away", [844, 340], [844, 390]],
  ["an iPad's split view", [1194, 834], [592, 834]],
] as const)
  test(`the battle has its new size at once: ${what}`, async ({ page }) => {
    const size = ([width, height]: readonly [number, number]) => ({
      width,
      height,
    });
    const errors = await duel(page, size(from));
    await page.setViewportSize(size(to));
    await frames(page, AT_ONCE);
    const { believed, real } = await sizes(page);
    expect(real.window).toEqual(to);
    expect(believed).toEqual(real);
    expect(errors).toEqual([]);
  });

test("a keyboard that opens is measured at once, by its own event", async ({
  page,
}) => {
  const errors = await duel(page, { width: 844, height: 390 });
  // Android resizes the window under it; an iPhone tells visualViewport only.
  const height = await page.evaluate(() => {
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      get: () => 180,
    });
    window.visualViewport!.dispatchEvent(new Event("resize"));
    return (window as any).__size.viewportHeight();
  });
  expect(height).toBe(180);
  expect(errors).toEqual([]);
});

test("a size that settles with no event is found within a moment", async ({
  page,
}) => {
  const errors = await duel(page, { width: 844, height: 390 });
  await page.evaluate(() => ((window as any).__quiet = true));
  await page.setViewportSize({ width: 390, height: 844 });
  await expect
    .poll(async () => {
      const { believed, real } = await sizes(page);
      return JSON.stringify(believed) === JSON.stringify(real);
    })
    .toBe(true);
  expect((await sizes(page)).real.window).toEqual([390, 844]);
  expect(errors).toEqual([]);
});
