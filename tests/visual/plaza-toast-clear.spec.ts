import { expect, test } from "@playwright/test";
import { openPlaza, settle, snap } from "./helpers";

// The game's toast in the Plaza on a phone sits in the band of the round
// buttons (Emote, Gifts, Album: over Dash and Jump). It stays clear of
// them: a long toast ran 11 px into Emote at 667x375, and 10 px with a
// Dynamic Island (19 Dec 2026). The longest toast the Plaza says, the gift
// boxes' hint, in the longest languages.
const GAP = 4;
for (const viewport of [
  { width: 667, height: 375, inset: null },
  { width: 844, height: 390, inset: null },
  {
    width: 852,
    height: 393,
    inset: { left: 59, right: 59, bottom: 21, top: 0 },
  },
  { width: 1440, height: 900, inset: null },
])
  for (const lang of ["en", "es", "vi"]) {
    const size = `${viewport.width}x${viewport.height}`;
    test(`the Plaza's toast stays clear of the buttons at ${size}${viewport.inset ? " with a Dynamic Island" : ""} (${lang})`, async ({
      browser,
    }, info) => {
      const phone = viewport.width < 1000;
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        isMobile: phone,
        hasTouch: phone,
      });
      try {
        const page = await context.newPage();
        await page.addInitScript(
          (lang) => localStorage.setItem("ea-locale", lang),
          lang,
        );
        const errors = await openPlaza(page, { giftHint: true });
        if (viewport.inset)
          await page.evaluate((inset) => {
            for (const [key, value] of Object.entries(inset))
              document.documentElement.style.setProperty(
                `--safe-${key}`,
                `${value}px`,
              );
          }, viewport.inset);
        await expect(page.locator("#toast.show")).toBeVisible({
          timeout: 15_000,
        });
        await settle(page);
        const seen = await page.evaluate(() => {
          const box = (el: Element) => {
            const r = el.getBoundingClientRect();
            return {
              left: r.left,
              top: r.top,
              right: r.right,
              bottom: r.bottom,
            };
          };
          const toast = document.getElementById("toast")!;
          return {
            toast: {
              ...box(toast),
              text: toast.textContent,
              clipped:
                toast.scrollWidth > toast.clientWidth + 1 ||
                toast.scrollHeight > toast.clientHeight + 1,
            },
            buttons: [
              ...document.querySelectorAll(
                ".plaza-layer .pz-round, .plaza-layer .pz-act",
              ),
            ]
              .filter((el) => el.checkVisibility())
              .map((el) => ({ id: el.id || el.className, ...box(el) })),
          };
        });
        expect(seen.buttons.length).toBeGreaterThan(3);
        const { toast } = seen;
        for (const b of seen.buttons) {
          // Apart on one axis at least, by the gap.
          const apart = Math.max(
            b.left - toast.right,
            toast.left - b.right,
            b.top - toast.bottom,
            toast.top - b.bottom,
          );
          expect(
            apart,
            `the toast "${toast.text}" and #${b.id}`,
          ).toBeGreaterThanOrEqual(GAP);
        }
        expect(toast.clipped, toast.text!).toBe(false);
        expect(toast.left).toBeGreaterThanOrEqual(viewport.inset?.left ?? 0);
        expect(toast.right).toBeLessThanOrEqual(
          viewport.width - (viewport.inset?.right ?? 0),
        );
        expect(toast.top).toBeGreaterThanOrEqual(0);
        await snap(page, info, `plaza-toast-clear-${size}-${lang}`);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
  }
