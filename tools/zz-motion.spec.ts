import { test } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
// A page while it plays: a frame each STEP ms. PLAY="ch4.edge:1:5200,…"
const OUT = "/tmp/claude-0/s/602880262297/scratchpad/motion/";
for (const p of process.env.PLAY!.split(",")) {
  const [id, k, ms] = p.split(":");
  test(`${id} ${k}`, async ({ browser }) => {
    test.setTimeout(400_000);
    const ctx = await browser.newContext({ viewport: { width: 667, height: 375 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1.5 });
    const page = await ctx.newPage();
    await skipTour(page);
    await page.addInitScript((l) => localStorage.setItem("ea-locale", l), process.env.LANG2 ?? "en");
    await page.clock.install();
    await openLobby(page);
    await page.evaluate((c) => void (window as any).__storyComic.open(c), id);
    const comic = page.locator(".story-comic");
    await comic.locator(".sc-panel.is-shown").first().waitFor({ timeout: 40000 });
    const next = comic.locator(".sc-next");
    for (let i = 0; i < Number(k); i++) {
      const was = await comic.getAttribute("data-page");
      for (let j = 0; j < 6 && (await comic.getAttribute("data-page")) === was; j++) {
        const reply = comic.locator(".sc-reply");
        if (await reply.first().isVisible()) await reply.last().click(); else if (await next.isVisible()) await next.click();
        await page.clock.runFor(300); await page.waitForTimeout(80);
      }
    }
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 400);
    const step = Number(process.env.STEP ?? 200);
    const seen = await page.evaluate(() => { const w = window as any; w.__t = new WeakMap(); for (const a of document.getAnimations()) { a.pause(); w.__t.set(a, Number(a.currentTime ?? 0)); } return document.getAnimations().length; });
    console.log(id, k, await comic.getAttribute("data-page"), "animations", seen);
    for (let t = 0, i = 0; t <= Number(ms); t += step, i++) {
      await page.screenshot({ path: `${OUT}${id}-${k}-${String(i).padStart(2, "0")}.png`, animations: "allow" });
      await page.clock.runFor(step);
      await page.evaluate((d) => { const w = window as any; for (const a of document.getAnimations()) { if (!w.__t.has(a)) { a.pause(); w.__t.set(a, Number(a.currentTime ?? 0)); } const n = w.__t.get(a) + d; w.__t.set(a, n); a.currentTime = n; } }, step);
    }
    await ctx.close();
  });
}
