import { test } from "@playwright/test";
import { CHARACTERS } from "../../packages/shared/src";
import { openLobby, skipTour } from "./helpers";
test("tucked", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await skipTour(page);
  await openLobby(page);
  const ids = Object.keys(CHARACTERS);
  const pages = [];
  for (const facing of ["right", "left", "down"])
    for (let i = 0; i < ids.length; i += 6)
      pages.push({ id: `p${facing}${i}`, panels: [{ backdrop: "shallows-wide", width: 1, ms: 300,
        actors: ids.slice(i, i + 6).map((who, n) => ({ who, pose: "idle", facing, spot: { x: 9 + n * 16.4, bottom: 12, height: 50 },
          has: { picture: "shallows-order", x: Number(process.env.TX ?? 17), up: Number(process.env.TU ?? -6), width: 40, tilt: Number(process.env.TT ?? -10), tucked: true } })) }] });
  await page.evaluate((pages) => void (window as any).__storyComic.openData({ id: "tmp.tucked", chapter: 2, title: "story.ch2.title", kicker: "story.ch2.title", pages }), pages);
  await page.locator(".story-comic").waitFor();
  for (let p = 0; p < pages.length; p++) {
    await page.waitForTimeout(1200);
    await page.locator(".story-comic .sc-pages").screenshot({ path: `${process.env.OUT}/t${p}.png` });
    if (p < pages.length - 1) await page.locator(".story-comic .sc-next").click();
  }
});
