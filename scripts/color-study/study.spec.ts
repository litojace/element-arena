/** Shoots screens.ts in each look, size and language (playwright.config.ts). */
import { expect, test } from "@playwright/test";
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { animationsDone, measureContrast } from "../../tests/visual/contrast";
import { assertNoFontFallback } from "../../tests/visual/font-fallback";
import { skipTour } from "../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";
import { middayZone, player } from "../app-store/scenes";
import { SCREENS } from "./screens";

const SIZES = {
  phone: { width: 844, height: 390, touch: true },
  small: { width: 667, height: 375, touch: true },
  island: { width: 852, height: 393, touch: true },
  desktop: { width: 1440, height: 900, touch: false },
};
type Size = keyof typeof SIZES;
const list = (name: string, all: string[]) =>
  process.env[name]?.split(",") ?? all;

const out = process.env.OUT ?? "color-study-shots";
const scale = Number(process.env.SCALE) || 2;
const screens = list(
  "SCREENS",
  SCREENS.map((s) => s.name),
);
for (const look of list("LOOKS", ["today"]))
  for (const size of list("SIZES", ["phone"]) as Size[])
    for (const lang of list("LANGS", ["en"]))
      for (const screen of SCREENS.filter((s) => screens.includes(s.name))) {
        const name = `${screen.name}-${size}-${lang}-${look}`;
        test(name, async ({ browser }) => {
          const { touch, ...viewport } = SIZES[size];
          const context = await browser.newContext({
            viewport,
            deviceScaleFactor: scale,
            isMobile: touch,
            hasTouch: touch,
            timezoneId: middayZone(),
          });
          try {
            const page = await context.newPage();
            await player(page);
            await skipTour(page);
            await page.addInitScript(
              ({ look, lang }) => {
                if (look !== "today") (window as any).__colorLook = look;
                localStorage.setItem("ea-locale", lang);
              },
              { look, lang },
            );
            await screen.open(page);
            if (size === "island") await setInsets(page, ISLAND);
            await page.evaluate(() => document.fonts.ready);
            await page.waitForTimeout(1000);
            await animationsDone(page);
            expect(
              await page.evaluate(
                () => document.documentElement.dataset.color ?? "today",
              ),
            ).toBe(look);
            await assertNoFontFallback(page, name);
            mkdirSync(out, { recursive: true });
            await page.screenshot({ path: `${out}/${name}.png` });
            // CONTRAST=1: its words under AA, on the darker and the lighter
            // part of what is behind them.
            if (process.env.CONTRAST)
              for (const line of await measureContrast(
                page,
                name,
                [0.15, 0.5, 0.85],
              ))
                appendFileSync(`${out}/contrast.txt`, `${line}\n`);
            // DOM=1: the page's markup beside it, to write a look against.
            if (process.env.DOM)
              writeFileSync(`${out}/${name}.html`, await page.content());
          } finally {
            await context.close();
          }
        });
      }
