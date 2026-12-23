import { test } from "@playwright/test";
import { openLobby } from "./helpers";
import { shopServer, taking } from "./shop-server";
const OUT = process.env.OUT!, N = process.env.NAME!;
const IPAD = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15", IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
for (const [d, w, h, dpr, ua] of [["ipad13", 1376, 1032, 2, IPAD], ["promax", 956, 440, 3, IPHONE]] as const) for (const piece of ["nova-entrance", "borealis-entrance", "winter-entrance", "season-aurora-entrance", "eclipse-finale"]) test(`${d} ${piece}`, async ({ browser }) => {
  const look: any = piece.includes("entrance") ? { entrance: piece } : { victory: piece }; look.aura = "spark-aura";
  const c = await browser.newContext({ viewport: { width: w, height: h }, screen: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: true, hasTouch: true, userAgent: ua });
  const page = await c.newPage();
  await page.addInitScript((look) => { Object.defineProperty(Navigator.prototype, "maxTouchPoints", { get: () => 5 }); (window as any).__raids = { loadout: look, clears: 0, highestPeril: 0, bestSeconds: null, titles: [], cosmetics: Object.values(look) }; }, look);
  await shopServer(page, { cleared: ["voltkit"], loadout: look, raids: { cosmetics: Object.values(look) }, ...taking("pet-quillpup-dragonling") } as never);
  await openLobby(page); await page.locator("#lobby-fighter-art.is-ready").waitFor({ timeout: 60000 }); await page.waitForTimeout(3000); if (!decodeURIComponent((await page.locator("#lobby-fighter-art").getAttribute("data-preview-look"))!).includes(piece)) throw new Error("not worn: " + piece);
  await page.screenshot({ path: `${OUT}/${N}-${d}-${piece}-rest.png` });
  await page.evaluate((m) => (window as any).__lobbyPreview.play(m, 3000), look.entrance ? "wave" : "victory");
  await page.waitForFunction(() => { const w = window as any, t = Number(document.querySelector<HTMLElement>("#lobby-fighter-art")!.dataset.animationTime); w.__t0 ??= t; return t - w.__t0 > 1050; }, undefined, { polling: "raf" });
  await page.screenshot({ path: `${OUT}/${N}-${d}-${piece}-play.png` });
  await c.close();
});
