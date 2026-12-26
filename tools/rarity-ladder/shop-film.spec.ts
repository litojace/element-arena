import { expect, test } from "@playwright/test";
import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { openLobby, settle } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
/** FILM=<champion>:<skin>:<entrance item>:<folder>,…  Films the stage the Shop and the Wardrobe share, 30 a second. */
const OUT = process.env.OUT!, SECONDS = 3;
test.use({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
for (const film of process.env.FILM!.split(",")) {
  const [champion, skin, item, name] = film.split(":");
  test(name, async ({ page }) => {
    test.setTimeout(300_000);
    const out = join(OUT, name); rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
    await page.addInitScript((c) => ((window as any).__savedFighter = c), champion);
    await page.clock.install();
    await shopServer(page, { looks: { [champion]: { skin, stage: 3 } }, owned: [skin, item], cleared: [], raids: { cosmetics: [item] }, loadout: { entrance: item } } as never);
    await openLobby(page);
    await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
    await expect(page.locator(".fit-stage .shop-live-stage")).toHaveClass(/is-ready/, { timeout: 60_000 });
    await settle(page);
    await page.locator('[data-fit-slot="entrance"]').click();
    await page.waitForTimeout(900);
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 200);
    await page.locator('[data-fit-play="entrance"]').evaluate((b) => (b as HTMLElement).click());
    const clip = (await page.locator(".fit-stage").boundingBox())!;
    for (let f = 0; f < SECONDS * 30; f++) {
      await page.clock.runFor(1000 / 30);
      await page.screenshot({ path: join(out, `${String(f).padStart(4, "0")}.png`), clip, animations: "allow" });
    }
  });
}
