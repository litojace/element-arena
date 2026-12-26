import { expect, test } from "@playwright/test";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { openLobby, skipTour, snap } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";

// The rail's lit block (the open screen's button: a slanted cream block
// behind it, themes/poster/lobby.css) fits every rail name in every
// language: 2 px or more of cream past each end of the name where the
// slanted edges cross it, the name inside its button, and the block's
// corners on the button's edge. Japanese ミッション ran 12 px out of the
// desktop rail's button and touched the phone's block (LEAD, 16 Dec); the
// rails widened to fit their longest names.
const LANGS = ["en", "es", "vi", "zh-Hans", "ja", "ko"] as const;
const SIZES = [
  { width: 1440, height: 900, phone: false, island: false },
  { width: 1024, height: 768, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 667, height: 375, phone: true, island: false },
];
for (const size of SIZES)
  for (const lang of LANGS)
    test(`every rail name fits its lit block in ${lang} at ${size.width}x${size.height}`, async ({
      browser,
    }, info) => {
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        await skipTour(page);
        await page.addInitScript((id) => {
          localStorage.setItem("ea-locale", id);
        }, lang);
        const errors = await openLobby(page);
        if (size.island) await setInsets(page, ISLAND);
        const rail = page.locator(".lobby-rail > button");
        // Each button lit in turn, as when its screen is open.
        const fits = await rail.evaluateAll((buttons) =>
          buttons.map((b) => {
            b.setAttribute("aria-current", "page");
            const box = b.getBoundingClientRect();
            const name = b.querySelector("span")!.getBoundingClientRect();
            const block = getComputedStyle(b, "::before");
            const left = box.left + parseFloat(block.left);
            const right = box.right - parseFloat(block.right);
            const top = box.top + parseFloat(block.top);
            const bottom = box.bottom - parseFloat(block.bottom);
            // skewX about the block's middle: x moves by -tan * (y - middle).
            const lean = new DOMMatrix(block.transform).c;
            const mid = (top + bottom) / 2;
            const at = (y: number) => ({
              l: left + lean * (y - mid),
              r: right + lean * (y - mid),
            });
            const fit = {
              action: b.getAttribute("data-lobby-action"),
              room: Math.min(
                ...[name.top, name.bottom].flatMap((y) => [
                  name.left - at(y).l,
                  at(y).r - name.right,
                ]),
              ),
              inButton: name.left >= box.left && name.right <= box.right,
              corners: Math.min(
                ...[top, bottom].flatMap((y) => [
                  at(y).l - box.left,
                  box.right - at(y).r,
                ]),
              ),
            };
            b.removeAttribute("aria-current");
            return fit;
          }),
        );
        expect(fits).toHaveLength(6);
        for (const f of fits) {
          expect(f.inButton, `${f.action}'s name in its button`).toBe(true);
          expect(
            f.room,
            `cream past ${f.action}'s name`,
          ).toBeGreaterThanOrEqual(2);
          expect(
            f.corners,
            `${f.action}'s block corners on the button`,
          ).toBeGreaterThanOrEqual(-0.5);
        }
        // The names are the six languages' own.
        await expect(
          page.locator('.lobby-rail [data-lobby-action="missions"] > span'),
        ).toHaveText(MESSAGES[lang]["hub.rail.missions"]);
        await expectMarksWhole(page, `${lang} rail`);
        await snap(page, info, `rail-lit-${lang}-${size.width}x${size.height}`);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
