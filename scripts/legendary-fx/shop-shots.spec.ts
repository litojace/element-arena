/**
 * The fitting room's play buttons with a Legendary tried on, for the
 * Legendary effects proposal (docs/skins/legendary-fx-proposal): the
 * prototype adds the Ultimate button next to Entrance and Victory, as a
 * Mythical has. At 667×375, 844×390 and 852×393 with the Dynamic Island,
 * in English, Spanish and Vietnamese: screenshots, the shared layout
 * rules, marks whole, and the three buttons one size, at least 44 px, on
 * one row, their labels whole.
 *
 *   OUT=/tmp/fx npx playwright test --config scripts/legendary-fx/playwright.config.ts scripts/legendary-fx/shop-shots.spec.ts
 */
import { expect, test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { openLobby, settle, skipTour } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import {
  ISLAND,
  layoutProblems,
  setInsets,
} from "../../tests/visual/ui-measure";
import { expectMarksWhole } from "../../tests/visual/marks-cut";

const OUT = resolve(process.env.OUT ?? "legendary-fx");
const LOOK = process.env.LOOK ?? "voltkit-sky-pirates";
const SIZES = [
  { name: "667x375", width: 667, height: 375, island: false },
  { name: "844x390", width: 844, height: 390, island: false },
  { name: "852x393-island", width: 852, height: 393, island: true },
];

for (const lang of ["en", "es", "vi"])
  for (const size of SIZES)
    test(`the Ultimate button in ${lang} at ${size.name}`, async ({
      browser,
    }) => {
      test.setTimeout(180_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      });
      try {
        const page = await context.newPage();
        await shopServer(page, { balance: 9000, cost: 500 });
        await skipTour(page);
        await page.addInitScript((id) => {
          localStorage.setItem("ea-locale", id);
        }, lang);
        await openLobby(page);
        if (size.island) await setInsets(page, ISLAND);
        await page.evaluate(
          (c) => (window as any).__choose(c),
          LOOK.split("-")[0],
        );
        await page.click('.lobby-rail [data-lobby-action="shop"]');
        await page.click('[data-ui-section="skins"]');
        const item = page.locator(`.fit-room [data-ui-item="${LOOK}"]`);
        await item.scrollIntoViewIfNeeded();
        await item.click();
        const ult = page.locator('[data-fit-play="ultimate"]');
        await expect(ult).toBeVisible();
        await settle(page);
        const name = `ultimate-${lang}-${size.name}`;
        mkdirSync(OUT, { recursive: true });
        await page.screenshot({ path: join(OUT, `${name}.png`) });
        const buttons = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>("[data-fit-play]")].map(
            (b) => {
              const r = b.getBoundingClientRect();
              const words = b.querySelector("span") ?? b;
              return {
                play: b.dataset.fitPlay,
                w: Math.round(r.width),
                h: Math.round(r.height),
                top: Math.round(r.top),
                cut: words.scrollWidth > words.clientWidth + 1,
                label: (b.textContent ?? "").trim(),
              };
            },
          ),
        );
        console.log(name, JSON.stringify(buttons));
        expect(buttons.map((b) => b.play)).toEqual([
          "entrance",
          "victory",
          "ultimate",
        ]);
        for (const b of buttons) {
          expect
            .soft(b.h, `${name} ${b.play} height`)
            .toBeGreaterThanOrEqual(44);
          expect
            .soft(b.w, `${name} ${b.play} width`)
            .toBeGreaterThanOrEqual(44);
          expect.soft(b.cut, `${name} ${b.play} label whole`).toBe(false);
        }
        expect
          .soft(
            new Set(buttons.map((b) => `${b.w}x${b.h}`)).size,
            `${name} one size`,
          )
          .toBe(1);
        expect
          .soft(new Set(buttons.map((b) => b.top)).size, `${name} one row`)
          .toBe(1);
        expect
          .soft(
            await layoutProblems(page, {
              inset: size.island ? ISLAND : undefined,
              phone: true,
            }),
            name,
          )
          .toEqual([]);
        await expectMarksWhole(page, name);
      } finally {
        await context.close();
      }
    });
