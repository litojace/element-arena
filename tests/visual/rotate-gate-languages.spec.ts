import { expect, test } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { expectClearance } from "./clearance";
import { expectNoFontFallback } from "./font-fallback";
import { openHub, settle, snap } from "./helpers";
import { stackedTouches } from "./stacked-lines";

// The cover that asks for landscape (index.html, #rotate-gate) on a phone
// held upright: in the player's language, whole and centred. It was English
// in every language (23 Dec 2026).
const LANGS: Locale[] = ["en", "vi", "es", "zh-Hans", "ja", "ko"];
const SIZES = [
  { width: 375, height: 667 },
  { width: 393, height: 852 },
];

for (const lang of LANGS)
  for (const size of SIZES)
    test(`the rotate cover in ${lang} at ${size.width}x${size.height}`, async ({
      browser,
    }, info) => {
      const context = await browser.newContext({
        viewport: size,
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      });
      try {
        const page = await context.newPage();
        await page.addInitScript(
          (id) => localStorage.setItem("ea-locale", id),
          lang,
        );
        const errors = await openHub(page);
        const gate = page.locator("#rotate-gate");
        await expect(gate).toBeVisible();
        const words = MESSAGES[lang];
        await expect(gate.locator("h2")).toHaveText(words["misc.rotate.title"]);
        await expect(gate.locator("p")).toHaveText(words["misc.rotate.note"]);
        const button = gate.locator("#rotate-gate-lock");
        await expect(button).toHaveText(words["misc.rotate.turn"]);
        // Shown only where the browser can turn the screen: measure it too.
        await button.evaluate((el: HTMLButtonElement) => (el.hidden = false));
        await settle(page);

        const off = await gate.evaluate((el) =>
          [...el.querySelectorAll<HTMLElement>("h2, p, button")].flatMap(
            (part) => {
              const range = document.createRange();
              range.selectNodeContents(part);
              const r = range.getBoundingClientRect();
              const middle = (r.left + r.right) / 2;
              return r.left >= 16 &&
                r.right <= innerWidth - 16 &&
                Math.abs(middle - innerWidth / 2) <= 2 &&
                part.scrollWidth <= part.clientWidth + 1
                ? []
                : [`${part.textContent!.trim()}: ${r.left} to ${r.right}`];
            },
          ),
        );
        expect(off, "lines cut or off the middle").toEqual([]);
        expect(
          (await button.boundingBox())!.height,
          "the button's height",
        ).toBeGreaterThanOrEqual(44);
        const where = `rotate-gate-${lang}-${size.width}x${size.height}`;
        await expectNoFontFallback(page, where);
        expect(await stackedTouches(page, "#rotate-gate h2")).toEqual([]);
        await snap(page, info, where);
        // The cover hides the Lobby, whose squeezed words aren't its concern.
        await gate.evaluate((el) => {
          for (const other of el.parentElement!.children)
            if (other !== el) (other as HTMLElement).style.display = "none";
        });
        await expect(gate).toBeVisible();
        await expectClearance(page, where);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
