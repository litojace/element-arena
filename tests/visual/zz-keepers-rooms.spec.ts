import { test } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
for (const den of ["club", "locker", "tree", "dojo", "beach", "cabin", "roof", "space"])
  test(`empty ${den}`, async ({ browser }) => {
    // 1600x720 at z 0.8: units x -200..1800, y -100..800, 1.6 px a unit.
    const context = await browser.newContext({ viewport: { width: 1600, height: 720 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
    const page = await context.newPage();
    await skipTour(page);
    await page.addInitScript((d) => ((window as any).__dens = { den: d, owned: ["cabin", "roof", "space"] }), den);
    await openLobby(page);
    await page.waitForTimeout(1500);
    await page.evaluate(async (src) => {
      const m = await import(/* @vite-ignore */ `/@fs${src}`);
      const box = document.querySelector<HTMLElement>("#lobby-den")!;
      const style = document.createElement("style");
      style.textContent = "body *{visibility:hidden!important} #lobby-den, #lobby-den *{visibility:visible!important} #lobby-den, #lobby-den *{transition:none!important}";
      document.head.append(style);
      await new Promise((r) => setTimeout(r, 300));
      m.aimDen(box, { z: 0.8, dy: -64 }, { w: 1600, h: 720 });
    }, process.cwd() + "/apps/client/src/lobby-dens/index.ts");
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${process.env.ROOMS}/${den}.png` });
    await context.close();
  });
