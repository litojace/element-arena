import { test } from "@playwright/test";
import { shopServer, exposeAccount } from "../../tests/visual/shop-server";
import { openLobby, openWardrobe } from "../../tests/visual/helpers";
const IDS = [["entrance","season-astral-entrance"],["entrance","nova-entrance"],["victory","season-astral-victory"],["victory","season-aurora-victory"],["victory","eclipse-finale"],["victory","galaxy-victory"]];
const OUT = process.env.PLACES!;
for (const [w, h] of [[852, 393]] as const)
  for (const champ of ["voltkit"])
    test(`${champ} ${w}`, async ({ browser }) => {
      test.setTimeout(240000);
      const c = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 1000, hasTouch: w < 1000 });
      const page = await c.newPage(); page.setDefaultTimeout(20000); page.on('pageerror', (e) => console.log('PAGEERROR', e.message, (e.stack ?? '').split('\n').slice(1, 7).join(' | '))); page.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text().slice(0, 300)));
      await exposeAccount(page);
      await shopServer(page, { owned: IDS.map(([, i]) => i) });
      await openLobby(page);
      await page.evaluate((id) => (window as any).__choose(id), champ);
      await openWardrobe(page);
      for (const [slot, id] of IDS) {
        await page.click(`[data-fit-slot="${slot}"]`).catch(() => {});
        const tile = page.locator(`[data-ui-item="${id}"]`).first();
        if (!(await tile.count())) { console.log("no tile", id); await page.screenshot({ path: `${OUT}/${champ}-${w}-${slot}-none.png` }); continue; }
        await tile.scrollIntoViewIfNeeded();
        await tile.click({ timeout: 8000 });
        for (let i = 0; i < 4; i++) { await page.waitForTimeout(350); await page.screenshot({ path: `${OUT}/${champ}-${w}-${id}-${i}.png` }); }
      }
      await c.close();
    });
