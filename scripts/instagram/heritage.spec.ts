/**
 * The heritage sets post (docs/instagram.md, post 20): one figure from each
 * Legendary heritage set, tried on in the game's own fitting room, its
 * stage alone as skins.spec.ts records it. Frames while it stands, then
 * through its Entrance and Victory, a few a second: pick each one by eye.
 *
 *   npx playwright test --config scripts/instagram/playwright.config.ts heritage
 *   SKIN=lumoth-hon-viet ... heritage   # one
 *
 * Writes instagram-clips/heritage/<skin>/<play>-NN.jpg.
 */
import { expect, test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { lookShown, openHub } from "../../tests/visual/helpers";
import { exposeAccount, shopServer } from "../../tests/visual/shop-server";

const OUT = "instagram-clips/heritage";
/** One figure per set: [skin, its fighter]. Five fighters, none twice. */
export const HERITAGE: [skin: string, champion: string][] = [
  ["lumoth-hon-viet", "lumoth"],
  ["sunbara-wa-no-kokoro", "sunbara"],
  ["tidefin-arirang", "tidefin"],
  ["coilemur-hua-yun", "coilemur"],
  ["cindrake-alma-mexicana", "cindrake"],
];
const STEP = 32;
const CLIP = { x: 400, y: 200, width: 1200, height: 1500 };
/** What the stage plays, how long, and how often a frame is kept (ms). */
const PLAYS: [play: string | null, ms: number, every: number][] = [
  [null, 1200, 400],
  ["entrance", 3000, 200],
  ["victory", 3000, 200],
];

for (const [skin, champion] of HERITAGE.filter(
  ([s]) => !process.env.SKIN || process.env.SKIN.split(",").includes(s),
))
  test(`heritage ${skin}`, async ({ browser }) => {
    test.setTimeout(300_000);
    const context = await browser.newContext({
      viewport: { width: 2000, height: 2500 },
      deviceScaleFactor: 1,
    });
    try {
      const page = await context.newPage();
      await page.clock.install();
      await exposeAccount(page);
      await shopServer(page, { balance: 2340, cost: 500 });
      await openHub(page);
      await page.evaluate((c) => {
        (window as any).__choose(c);
        void (window as any).__account.showShop("skins");
      }, champion);
      await expect(page.locator(".fit-stage .shop-live-stage")).toHaveClass(
        /is-ready/,
      );
      expect(await lookShown(page)).toBe("poster");
      const item = page.locator(`.fit-room [data-ui-item="${skin}"]`);
      await item.scrollIntoViewIfNeeded();
      await item.click();
      await page.addStyleTag({
        content: `.fit-stage { position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important; max-width: none !important; max-height: none !important; margin: 0 !important; border-radius: 0 !important; z-index: 2147483000 !important; }
.fit-plays, .fit-stage-foot, .fit-stage-info { opacity: 0 !important; }`,
      });
      await page.waitForTimeout(1200);
      const dir = `${OUT}/${skin}`;
      mkdirSync(dir, { recursive: true });
      await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
      for (const [play, ms, every] of PLAYS) {
        if (play)
          await page
            .locator(`[data-fit-play="${play}"]`)
            .dispatchEvent("click");
        let n = 0;
        for (let t = 0; t < ms; t += STEP) {
          await page.clock.runFor(STEP);
          if (t % every >= STEP) continue;
          await page.screenshot({
            path: `${dir}/${play ?? "idle"}-${String(n++).padStart(2, "0")}.jpg`,
            type: "jpeg",
            quality: 92,
            clip: CLIP,
          });
        }
      }
    } finally {
      await context.close();
    }
  });
