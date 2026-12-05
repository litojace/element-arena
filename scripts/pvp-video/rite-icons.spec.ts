/**
 * The rite icons the game's rite cards show (rite-icons.ts: the icon of the
 * skill a rite changes, with a corner badge for the kind of change), one
 * pair of PNGs each, for the duel Reel's "RITES SO FAR" row (reel.py).
 *
 *   FRAMES=pvp-video/duel/frames.json OUT=pvp-video/duel/rite-icons \
 *     npx playwright test --config scripts/pvp-video/playwright.config.ts rite-icons.spec.ts
 *
 * Draws the rites in FRAMES's rites table, by the game's own code and
 * stylesheet, at three times the card's size: <id>.black.png and
 * <id>.white.png, the icon on black and on white (reel.py lifts it off).
 */
import { mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, test } from "@playwright/test";

const FRAMES = resolve(process.env.FRAMES ?? "pvp-video/duel/frames.json");
const OUT = resolve(process.env.OUT ?? "pvp-video/duel/rite-icons");

test("rite icons", async ({ browser }) => {
  const ids = Object.keys(JSON.parse(readFileSync(FRAMES, "utf8")).rites);
  expect(ids.length, "rites in the frames' table").toBeGreaterThan(0);
  mkdirSync(OUT, { recursive: true });
  const context = await browser.newContext({
    viewport: { width: 900, height: 600 },
    deviceScaleFactor: 3,
  });
  const page = await context.newPage();
  await page.goto("/");
  await page.waitForFunction(() => document.readyState === "complete");
  const root = resolve(".");
  const drawn = await page.evaluate(
    async ({ ids, root }) => {
      const icons = await import(`/@fs${root}/apps/client/src/rite-icons.ts`);
      const shared = await import(`/@fs${root}/packages/shared/src/index.ts`);
      // Only the icons on the page, on nothing, so each PNG is see-through.
      for (const el of [document.documentElement, document.body])
        el.style.background = "transparent";
      const box = document.createElement("div");
      box.style.cssText =
        "position:fixed;inset:0;z-index:2147483647;display:flex;flex-wrap:wrap;gap:4px;align-items:flex-start";
      for (const id of ids) {
        const rite = shared.RITES.find((r: { id: string }) => r.id === id);
        if (!rite) continue;
        const cell = document.createElement("div");
        cell.dataset.rite = id;
        cell.style.cssText = "padding:8px;display:inline-block";
        cell.innerHTML = icons.riteIcon(rite, "large");
        box.append(cell);
      }
      document.body.replaceChildren(box);
      return box.children.length;
    },
    { ids, root },
  );
  expect(drawn, "rites drawn").toBe(ids.length);
  await page.evaluate(() => document.fonts.ready);
  // The page paints its own ground behind everything, so a see-through
  // shot isn't possible: each icon is taken on black and on white, and
  // reel.py works out its transparency from the two.
  for (const ground of ["black", "white"]) {
    await page.evaluate((g) => {
      (document.body.firstElementChild as HTMLElement).style.background = g;
    }, ground);
    for (const id of ids)
      await page
        .locator(`[data-rite="${id}"]`)
        .screenshot({ path: join(OUT, `${id}.${ground}.png`) });
  }
  await context.close();
});
