import { test } from "@playwright/test";
import { openComic, stepOnce } from "./comic-reading";
const OUT = process.env.SHOTS!;
for (const [id, taps] of [
  ["ch3.yard", 2],
  ["ch3.wick-lit", 0],
  ["ch3.back-on", 0],
] as const)
  test(`low ${id}`, async ({ browser }) => {
    const { context, page } = await openComic(browser, id, "en", { width: 667, height: 375, phone: true }, {
      before: () => localStorage.setItem("ea-graphics", "low"),
    });
    for (let i = 0; i < taps; i++) await stepOnce(page, () => page.keyboard.press("ArrowRight"));
    for (const ms of [0, 700, 1250, 1700, 2900, 3600]) {
      await page.evaluate((ms) => {
        const p = document.querySelector(".sc-panel.is-playing");
        for (const a of p?.getAnimations({ subtree: true }) ?? []) { a.pause(); a.currentTime = ms; }
      }, ms);
      await page.screenshot({ path: `${OUT}/${id}-${String(ms).padStart(4, "0")}.png`, scale: "css" });
    }
    console.log(id, await page.evaluate(() => [...document.querySelectorAll(".sc-panel.is-playing .sc-actor")].map((e) => [(e as HTMLElement).dataset.who, e.className, (e as HTMLElement).style.cssText])));
    await context.close();
  });
