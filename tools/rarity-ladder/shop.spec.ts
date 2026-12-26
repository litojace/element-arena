import { expect, test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { openLobby, settle } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import { DRAWN_ENTRANCES, victoryStill } from "../../apps/client/src/skins/collection-fx";
import { ownScene } from "../../apps/client/src/skins/own-scene";
import { pieces } from "./pieces";
const OUT = process.env.OUT!, ONLY = (process.env.ONLY ?? "").split(",").filter(Boolean);
test.use({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
/** The stage of the Shop and the Wardrobe (they share it) and the item's tile. */
for (const p of pieces().filter((p) => !ONLY.length || ONLY.includes(p.id)))
  test(`${p.slot} ${p.id}`, async ({ page }) => {
    mkdirSync(OUT, { recursive: true });
    const skin = p.from === "skin" ? p.id : null, own = skin && ownScene(p.slot, skin);
    const still = own ? own.still : skin ? 0.5 : (p.slot === "entrance" ? DRAWN_ENTRANCES[p.id]?.still : victoryStill(p.id)) ?? (p.slot === "entrance" ? 0.25 : 0.9);
    await page.addInitScript(() => ((window as any).__savedFighter = "voltkit"));
    await page.clock.install();
    await shopServer(page, { looks: skin ? { voltkit: { skin, stage: 3 } } : {}, owned: skin ? [skin] : [p.id], cleared: skin ? [] : ["voltkit"], raids: { cosmetics: skin ? [] : [p.id] }, loadout: skin ? {} : { [p.slot]: p.id } } as never);
    await openLobby(page);
    await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
    await expect(page.locator(".fit-stage .shop-live-stage")).toHaveClass(/is-ready/, { timeout: 60_000 });
    await settle(page);
    await page.locator(`[data-fit-slot="${p.slot}"]`).click();
    const tile = page.locator(`[data-ui-item="${skin ? "none" : p.id}"]`).first();
    if (!skin || own) { await tile.scrollIntoViewIfNeeded(); await page.waitForTimeout(900); await tile.screenshot({ path: join(OUT, `tile__${p.slot}__${p.id}.png`) }); }
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 200);
    await page.locator(`[data-fit-play="${p.slot}"]`).evaluate((b) => (b as HTMLElement).click());
    let at = 0;
    for (const t of [still]) {
      while (at < t + 0.05) { await page.clock.runFor(1000 / 30); at += 1 / 30; }
      const box = (await page.locator(".fit-stage").boundingBox())!;
      const unit = await page.evaluate(() => { const h = document.querySelector<HTMLElement>(".shop-live-stage")!; return h.offsetWidth / Number(h.querySelector(".stage-light")!.getAttribute("viewBox")!.split(" ")[2]); });
      console.log(JSON.stringify({ id: p.id, slot: p.slot, t: +t.toFixed(2), still, w: box.width, h: box.height, x: box.x, unit }));
      await page.screenshot({ path: join(OUT, `stage__${p.slot}__${p.id}__${t.toFixed(2)}.png`), clip: box, animations: "allow" });
    }
  });
