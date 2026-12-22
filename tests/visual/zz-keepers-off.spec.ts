import { test } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
import { mkdirSync, writeFileSync } from "node:fs";
const OUT = process.env.OFF_OUT!;
for (const [w, h] of [[667, 375],[852, 393],[1440, 900]])
  for (const den of ["club", "cabin", "roof"])
    test(`off ${w} ${den}`, async ({ browser }) => {
      mkdirSync(OUT, { recursive: true });
      const context = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 1000, hasTouch: w < 1000, reducedMotion: "reduce" });
      const page = await context.newPage();
      await skipTour(page);
      // As a production build has it: no story screens.
      await page.route(/story-flag\.ts/, async (route) => {
        const body = await (await route.fetch()).text();
        await route.fulfill({ contentType: "text/javascript", body: body.replace(/import\.meta\.env\.DEV/g, "false") });
      });
      await page.addInitScript((den) => { (window as any).__dens = { den, owned: ["cabin", "roof"] }; (window as any).__keepersOff = true; }, den);
      await openLobby(page);
      await page.waitForTimeout(3000);
      const shot = async (name: string) => {
        await page.screenshot({ path: `${OUT}/${name}-${den}-${w}.png` });
        writeFileSync(`${OUT}/${name}-${den}-${w}.txt`, await page.evaluate(() => document.body.innerText));
      };
      await shot("lobby");
      await page.evaluate(() => (document.querySelector("#hub-den") as HTMLElement | null)?.click());
      await page.waitForTimeout(1500);
      await shot("sheet");
      await context.close();
    });
