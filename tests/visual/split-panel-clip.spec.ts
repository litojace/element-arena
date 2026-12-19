import { expect, test } from "@playwright/test";
import { openLobby, settle } from "./helpers";
import { closeSpot } from "./ui-measure";
import { shopServer } from "./shop-server";
import { expectNewInShop, pinShopClock } from "./shop-clock";

// A split panel's two columns (the stage and the main column: tabs, list,
// foot) only clip what overflows them: their own list scrolls inside. With
// `overflow: hidden` a script or a focus could still scroll the column
// itself: Playwright's click scrolling the Shop's deal into view moved the
// whole main column up 108 px, Close and the head with it, while the
// catalogue was still settling under load (fitting-room.spec "layout",
// 14 Dec). ui/split-columns.ts puts a scrolled column straight back.
test("a split panel's columns never scroll, whatever scrolls into view", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
  });
  try {
    const page = await context.newPage();
    // Today's "New in the Shop" follows the Shop's clock: measure the same
    // page whatever the date (issue #1200).
    await pinShopClock(page);
    await shopServer(page, { owned: ["voltkit-midnight"] });
    await openLobby(page);
    await page.click('.lobby-rail [data-lobby-action="shop"]');
    await expect(page.locator(".fit-room")).toBeVisible();
    await expectNewInShop(page);
    await settle(page);
    await page.evaluate(() => {
      const main = document.querySelector<HTMLElement>(".ui-split-main")!;
      const stage = document.querySelector<HTMLElement>(".ui-split-stage")!;
      // What a script, a focus or a test's click can do to a column.
      main.scrollTop = 120;
      stage.scrollTop = 120;
      const last = [...main.querySelectorAll(".ui-panel-body *")].pop()!;
      last.scrollIntoView({ block: "end" });
    });
    // Scroll events come with the next frame.
    const scrolled = await page.evaluate(async () => {
      await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 50)));
      const main = document.querySelector<HTMLElement>(".ui-split-main")!;
      const stage = document.querySelector<HTMLElement>(".ui-split-stage")!;
      return { main: main.scrollTop, stage: stage.scrollTop };
    });
    expect(scrolled).toEqual({ main: 0, stage: 0 });
    // Close stays in its corner, as on every screen.
    expect(await closeSpot(page)).toEqual([{ right: 11, top: 11, size: 44 }]);
  } finally {
    await context.close();
  }
});
