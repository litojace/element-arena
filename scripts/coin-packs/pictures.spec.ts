import { expect, test, type Browser } from "@playwright/test";
import { sellCoins, type CoinSale } from "../../tests/visual/coin-fakes";
import { founderServer } from "../../tests/visual/founder-fakes";
import { guestAccount } from "../../tests/visual/guest-saves";
import { openLobby, settle } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";

// Pictures of the Shop's Coins tab for the owner (OUT=<folder>): four
// screens in four languages, a guest, the way from an item, and each tile
// close up.
const OUT = process.env.OUT!;
const SIZES = [
  [667, 375, 0],
  [844, 390, 0],
  [852, 393, 1],
  [1440, 900, 0],
] as const;
interface Look {
  size?: (typeof SIZES)[number];
  lang?: string;
  sale?: CoinSale;
  balance?: number;
  scale?: number;
}
async function openShop(browser: Browser, o: Look) {
  const [width, height, island] = o.size ?? SIZES[0];
  const c = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: o.scale ?? 2,
    isMobile: height < 500,
    hasTouch: height < 500,
  });
  const page = await c.newPage();
  await page.addInitScript(
    (l) => localStorage.setItem("ea-locale", l),
    o.lang ?? "en",
  );
  await sellCoins(page, o.sale);
  await founderServer(page);
  if (o.sale?.guest) {
    await guestAccount(page);
    await page.addInitScript(() => {
      (window as any).__founder = {
        enabled: true,
        owned: false,
        canBuy: false,
        accountToken: null,
      };
    });
  }
  await shopServer(page, { balance: o.balance ?? 2340 });
  await openLobby(page);
  if (island) await setInsets(page, ISLAND);
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  await expect(page.locator(".founder-card")).toBeVisible();
  return {
    page,
    coins: async () => {
      await page.click('[data-ui-section="coins"]');
      await settle(page);
    },
    shot: (name: string) => page.screenshot({ path: `${OUT}/${name}.png` }),
    done: () => c.close(),
  };
}
for (const lang of ["en", "vi", "es", "ja"])
  for (const size of SIZES)
    test(`${lang} ${size[0]}`, async ({ browser }) => {
      const s = await openShop(browser, { size, lang });
      if (size[0] === 667) {
        await settle(s.page);
        await s.shot(`today-${lang}-667x375`);
      }
      await s.coins();
      await s.shot(`tab-${lang}-${size[0]}x${size[1]}`);
      await s.done();
    });
for (const lang of ["vi", "es"])
  test(`guest ${lang}`, async ({ browser }) => {
    const s = await openShop(browser, { lang, sale: { guest: true } });
    await s.page
      .locator(".founder-card [data-save-account]")
      .scrollIntoViewIfNeeded();
    await settle(s.page);
    await s.shot(`founder-guest-${lang}-667x375`);
    await s.coins();
    await s.shot(`guest-${lang}-667x375`);
    await s.page.click("[data-save-account]");
    await expect(s.page.locator("[data-profile-save] input")).toBeFocused();
    await settle(s.page);
    await s.shot(`save-${lang}-667x375`);
    await s.done();
  });
test("from an item", async ({ browser }) => {
  const s = await openShop(browser, {
    lang: "vi",
    balance: 100,
    size: SIZES[1],
  });
  await s.page.click('.fit-room [data-ui-section="skins"]');
  await s.page
    .locator(".fit-room .ui-panel-body [data-ui-item]:visible")
    .last()
    .click();
  await settle(s.page);
  await s.shot("item-vi-844x390");
  await s.page.click("[data-fit-coin-packs]");
  await settle(s.page);
  await s.shot("item-coins-vi-844x390");
  await s.done();
});
test("close up", async ({ browser }) => {
  const s = await openShop(browser, { scale: 4 });
  await s.coins();
  for (let i = 0; i < 5; i++)
    await s.page
      .locator(".coin-pack")
      .nth(i)
      .screenshot({ path: `${OUT}/zoom-${i}.png` });
  await s.page
    .locator(".fit-head")
    .screenshot({ path: `${OUT}/zoom-tabs.png` });
  await s.done();
});
