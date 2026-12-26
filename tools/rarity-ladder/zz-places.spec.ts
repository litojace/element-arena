import { test } from "@playwright/test";
import { openLobby, settle } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import { pieces } from "./pieces";
const O = process.env.OUT!;
for (const [w, h, n] of [[667, 375, "small"], [844, 390, "phone"], [1440, 900, "desktop"]] as const)
  test(n, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 1000, hasTouch: w < 1000 }), page = await ctx.newPage();
    const ids = pieces().filter((p) => p.from !== "skin").map((p) => p.id);
    await page.addInitScript(() => ((window as any).__savedFighter = "voltkit"));
    await shopServer(page, { owned: ids, raids: { cosmetics: ids }, loadout: { entrance: "skyfall-entrance", victory: "eclipse-finale" } } as never);
    await openLobby(page);
    await page.click('.lobby-rail [data-lobby-action="wardrobe"]'); await settle(page);
    for (const s of ["entrance", "victory"]) { await page.locator(`[data-fit-slot="${s}"]`).click(); await page.waitForTimeout(900); await page.screenshot({ path: `${O}/${n}-ward-${s}.png` }); }
    await page.goto("about:blank"); await ctx.close();
  });
test("shop", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage();
  await shopServer(page, {} as never); await openLobby(page);
  await page.click('.lobby-rail [data-lobby-action="shop"]'); await settle(page); await page.waitForTimeout(900);
  await page.screenshot({ path: `${O}/shop-first.png` });
  console.log(await page.evaluate(() => [...document.querySelectorAll(".fit-room button")].map((b) => [...b.getAttributeNames()].filter((n) => n.startsWith("data")).map((n) => n + "=" + b.getAttribute(n)).join(" ")).slice(0, 40).join("\n")));
});
