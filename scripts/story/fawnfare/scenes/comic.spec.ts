/**
 * Each option in a comic page of the finale, in English and Vietnamese
 * (comic-page.ts says what is drawn by what).
 */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { openLobby, skipTour } from "../../../../tests/visual/helpers";
import { assertNoFontFallback } from "../../../../tests/visual/font-fallback";
import { fawnSvg, transformed } from "../fawnfare";
import { startledRings } from "../anatomy";
import { OPTIONS, type OptionId } from "../options";

const OUT = process.env.FAWN_OUT ?? "fawnfare-shots";
mkdirSync(OUT, { recursive: true });
const PAGE =
  "/@fs" + fileURLToPath(new URL("./comic-page.ts", import.meta.url));
const LANGS = (process.env.FAWN_LANGS ?? "en,vi").split(",");

for (const id of Object.keys(OPTIONS) as OptionId[])
  for (const lang of LANGS)
    test(`comic ${id} ${lang}`, async ({ browser }) => {
      test.setTimeout(240_000);
      const context = await browser.newContext({
        viewport: { width: 844, height: 390 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      });
      const page = await context.newPage();
      await page.addInitScript((lang) => {
        try {
          localStorage.setItem("ea-locale", lang);
        } catch {}
      }, lang);
      await skipTour(page);
      await openLobby(page);
      const side = fawnSvg(id, "newborn", "left", { prefix: `c3-${id}` });
      const pictures = {
        startled: fawnSvg(id, "newborn", "down", {
          mood: "wide",
          prefix: `c1-${id}`,
          extra: startledRings("newborn", OPTIONS[id].dress.palette.glow),
        }),
        humming: fawnSvg(id, "newborn", "down", {
          mood: "shut",
          prefix: `c2-${id}`,
        }),
        // Facing right, leaning into the headbutt from its hind hooves.
        headbutt: transformed(
          side,
          "translate(200 0) scale(-1 1) rotate(-9 140 169)",
        ),
        glow: OPTIONS[id].dress.palette.glow,
      };
      await page.evaluate(
        async ([path, lang, pictures]) => {
          const m = await import(path as string);
          await m.showComic(lang, pictures);
        },
        [PAGE, lang, pictures] as const,
      );
      await page.waitForTimeout(400);
      await assertNoFontFallback(page, `comic ${id} ${lang}`, {
        root: ".ff-comic",
      });
      await page.screenshot({ path: `${OUT}/comic-${id}-${lang}.png` });
      await context.close();
    });
