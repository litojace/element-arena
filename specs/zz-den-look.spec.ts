// Scratch (not committed): each den frozen at set moments, for before/after.
import { expect, test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { openLobby, skipTour } from "./helpers";
const DENS = (process.env.DENS ?? "club,locker,tree,dojo,beach,cabin,roof,space").split(",");
const TIMES = (process.env.TIMES ?? "0,1.3,2.9,4.6,7.7,12.1,16.4,22.5").split(",").map(Number);
const OUT = process.env.OUT!;
const W = Number(process.env.W ?? 1440), H = Number(process.env.H ?? 900);
test.use({ viewport: { width: W, height: H } });
for (const den of DENS)
  test(`den look ${den}`, async ({ page }) => {
    test.setTimeout(180_000);
    mkdirSync(OUT, { recursive: true });
    await skipTour(page);
    await page.addInitScript((d) => { (window as any).__dens = d; }, { den, owned: ["cabin", "roof", "space"] });
    await openLobby(page);
    await expect.poll(() => page.evaluate(() => {
      const b = document.getElementById("lobby-den")!;
      return b.dataset.den + ":" + !!b.querySelector('image[href*="webp"], image[href^="/"]');
    }), { timeout: 60_000 }).toBe(`${den}:true`);
    await page.waitForTimeout(1500);
    await page.addStyleTag({ content: `body * { visibility: hidden !important; } #lobby-den, #lobby-den * { visibility: visible !important; }` });
    await page.evaluate(() => {
      const b = document.getElementById("lobby-den")!;
      b.classList.add("is-covered");
      for (const h of b.querySelectorAll<SVGGElement>(".den-hand")) {
        const at = { h: 305, m: 60, s: 180 }[h.dataset.hand as "h"];
        h.setAttribute("transform", `rotate(${at} ${h.dataset.c})`);
      }
    });
    for (const t of TIMES) {
      await page.evaluate((t) => {
        for (const a of document.getAnimations()) { a.pause(); a.currentTime = t * 1000; }
      }, t);
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      await page.locator("#lobby-den").screenshot({ path: `${OUT}/${den}-${String(t).padStart(4, "0")}.png`, animations: "allow" });
    }
  });
