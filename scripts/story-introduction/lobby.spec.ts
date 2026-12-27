/**
 * The Lobby today and with each design, alone and in a party, at each
 * moment of the story: OUT=<folder>, SCALE=1|2, LANGS=en,vi, ONLY=667,852.
 */
import { test } from "@playwright/test";
import { openLobby, settle, skipTour } from "../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";
import { party, run, SIZES } from "./on-page";

const OUT = process.env.OUT!;
const SCALE = Number(process.env.SCALE ?? 1);
const LANGS = (process.env.LANGS ?? "en").split(",");
const ONLY = (process.env.ONLY ?? "667,852,1024,1440").split(",").map(Number);
const PARTIES = (process.env.PARTIES ?? "1,2,4").split(",").map(Number);
const MOMENTS = ["before", "underway", "between", "done"] as const;

for (const lang of LANGS)
  for (const [w, h] of SIZES.filter(([w]) => ONLY.includes(w)))
    test(`Lobby ${w} ${lang}`, async ({ browser }) => {
      const phone = w < 1300;
      const context = await browser.newContext({
        viewport: { width: w, height: h },
        isMobile: phone,
        hasTouch: phone,
        deviceScaleFactor: SCALE,
      });
      const page = await context.newPage();
      page.on("pageerror", (e) => console.log(e.message));
      await skipTour(page);
      await page.addInitScript(
        (l) => localStorage.setItem("ea-locale", l),
        lang,
      );
      await openLobby(page);
      if (w === 852) await setInsets(page, ISLAND);
      await page.waitForTimeout(3000);
      await run(page, "speakDemo");
      for (const n of PARTIES) {
        if (n > 1) await party(page, n);
        await run(page, "showDesign", null, "before");
        await settle(page);
        const shot = (name: string) =>
          page.screenshot({ path: `${OUT}/${lang}-${w}-${n}-${name}.png` });
        await shot("today");
        for (const design of ["A", "B"])
          for (const moment of MOMENTS) {
            await run(page, "showDesign", design, moment);
            await page.waitForTimeout(350);
            await shot(`${design}-${moment}`);
          }
      }
    });
