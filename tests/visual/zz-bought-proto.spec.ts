import { expect, test } from "@playwright/test";
import { openLobby, settle } from "./helpers";
import { shopServer } from "./shop-server";
const OUT = process.env.PROTO_OUT!;
const WORDS = {
  heading: "Của bạn rồi nè!",
  note: "Bộ 4 món cho mọi tướng",
  wear: "Mặc luôn",
  wearAll: "Mặc cả bộ",
  later: "Để sau",
};
const SHOTS = [
  {
    item: process.env.PROTO_SKIN ?? "voltkit-hon-viet",
    section: "skins",
    name: "skin",
    w: 667,
    h: 375,
  },
  {
    item: process.env.PROTO_SKIN ?? "voltkit-hon-viet",
    section: "skins",
    name: "skin",
    w: 1440,
    h: 900,
  },
  { item: "galaxy-set", section: "collections", name: "set", w: 667, h: 375 },
];
for (const layout of ["card", "stage"])
  for (const s of SHOTS)
    test(`${layout} ${s.name} ${s.w}`, async ({ browser }) => {
      const phone = s.h < 500;
      const context = await browser.newContext({
        viewport: { width: s.w, height: s.h },
        isMobile: phone,
        hasTouch: phone,
        deviceScaleFactor: 2,
      });
      const page = await context.newPage();
      await page.addInitScript((w) => {
        localStorage.setItem("ea-locale", "vi");
        (window as any).__boughtWords = w;
      }, WORDS);
      await shopServer(page, { balance: 20000 });
      await openLobby(page);
      await page.evaluate((l) => ((window as any).__boughtLayout = l), layout);
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      await page.click(`[data-ui-section="${s.section}"]`);
      page.setDefaultTimeout(15_000);
      if (s.name === "set") await page.click('[data-fit-collection="galaxy"]');
      await page
        .locator(`[data-fit-region=body] [data-ui-item="${s.item}"]`)
        .first()
        .click();
      await expect(page.locator(".fit-room .shop-live-stage")).toHaveClass(
        /is-ready/,
        { timeout: 60_000 },
      );
      await page.click("[data-fit-buy]");
      await page.click("[data-ui-confirm-ok]");
      await expect(page.locator(".bought")).toBeVisible();
      await settle(page);
      await expect(page.locator(".bought .shop-live-stage")).toHaveClass(
        /is-ready/,
        { timeout: 60_000 },
      );
      const shots = s.name === "set" ? 6 : 1;
      for (let i = 0; i < shots; i++) {
        await page.waitForTimeout(500);
        await page.screenshot({
          path: `${OUT}/${layout}-${s.name}-${s.w}${i ? `-${i}` : ""}.png`,
        });
      }
      await context.close();
    });
