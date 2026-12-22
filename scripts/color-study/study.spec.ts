/** Shoots screens.ts in each look, size and language (playwright.config.ts). */
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { assertNoFontFallback } from "../../tests/visual/font-fallback";
import { skipTour } from "../../tests/visual/helpers";
import { middayZone, player } from "../app-store/scenes";
import { SCREENS } from "./screens";

const SIZES = {
  phone: { width: 844, height: 390, touch: true },
  small: { width: 667, height: 375, touch: true },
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
/** Every opening animation has ended (the dens' own loops never do): a slow
 * machine is otherwise shot halfway through a fade. */
const entrancesDone = (page: Page) =>
  page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (a) =>
          a.playState !== "running" ||
          a.effect?.getComputedTiming().endTime === Infinity,
      ),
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
            await page.evaluate(() => document.fonts.ready);
            await page.waitForTimeout(1000);
            await entrancesDone(page);
            expect(
              await page.evaluate(
                () => document.documentElement.dataset.color ?? "today",
              ),
            ).toBe(look);
            await assertNoFontFallback(page, name);
            mkdirSync(out, { recursive: true });
            await page.screenshot({ path: `${out}/${name}.png` });
            // DOM=1: the page's markup beside it, to write a look against.
            if (process.env.DOM)
              writeFileSync(`${out}/${name}.html`, await page.content());
          } finally {
            await context.close();
          }
        });
      }
