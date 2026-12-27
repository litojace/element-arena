/**
 * The Lobby today and with the story's card at the star's size: OUT, SCALE,
 * LANGS, ONLY as lobby.spec.ts; LAYS=top,side.
 */
import { test } from "@playwright/test";
import { openLobby, settle, skipTour } from "../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";
import { party, run, SIZES } from "./on-page";

const OUT = process.env.OUT!;
const LANGS = (process.env.LANGS ?? "en").split(",");
const ONLY = (process.env.ONLY ?? "667,852,1024,1440").split(",").map(Number);
const LAYS = (process.env.LAYS ?? "top").split(",");
const MOMENTS = ["before", "underway"] as const;

for (const lang of LANGS)
  for (const [w, h] of SIZES.filter(([w]) => ONLY.includes(w)))
    test(`small card ${w} ${lang}`, async ({ browser }) => {
      const phone = w < 1300;
      const context = await browser.newContext({
        viewport: { width: w, height: h },
        isMobile: phone,
        hasTouch: phone,
        deviceScaleFactor: Number(process.env.SCALE ?? 2),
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
      for (const n of [1, 4]) {
        if (n > 1) await party(page, n);
        await run(page, "showSmallCard", null);
        await settle(page);
        const shot = (name: string) =>
          page.screenshot({ path: `${OUT}/${lang}-${w}-${n}-${name}.png` });
        await shot("today");
        for (const lay of LAYS)
          for (const moment of MOMENTS) {
            await run(page, "showSmallCard", moment, lay);
            await page.waitForTimeout(500);
            await shot(`${lay}-${moment}`);
            const at = await page.evaluate(() =>
              [".lobby-star", ".sc-card"].map((s) => {
                const { x, y, width, height } = document
                  .querySelector(s)!
                  .getBoundingClientRect();
                return [x, y, width, height].map((v) => +v.toFixed(1));
              }),
            );
            console.log(lang, w, n, lay, moment, JSON.stringify(at));
          }
      }
    });
