import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { openPlaza, settle, snap } from "./helpers";
import { PARTY_OF_THREE, sayParty } from "./plaza-party-fake";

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

// The line that says Auto set the Plaza to Low is about how the game looks:
// it never stands over your own fighter, nor on anything of the HUD, on a
// phone (22 Dec 2026: low, it covered the body from the chest down). Alone,
// with Invite beside Plaza Today, and with your party's chip there (1 Jan
// 2027: it ran 10 px into Invite at 667x375).
for (const viewport of [
  { width: 667, height: 375, inset: null },
  { width: 844, height: 390, inset: null },
  {
    width: 852,
    height: 393,
    inset: { left: 59, right: 59, bottom: 21, top: 0 },
  },
])
  for (const [lang, inParty] of (
    ["en", "vi", "es", "zh-Hans", "ja", "ko"] as const
  ).flatMap((lang) => [[lang, false] as const, [lang, true] as const])) {
    const size = `${viewport.width}x${viewport.height}`;
    test(`Auto's line in the Plaza is clear of you and the HUD at ${size} (${lang}${inParty ? ", in a party" : ""})`, async ({
      browser,
    }, info) => {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        isMobile: true,
        hasTouch: true,
      });
      try {
        const page = await context.newPage();
        await page.addInitScript(
          (lang) => localStorage.setItem("ea-locale", lang),
          lang,
        );
        const errors = await openPlaza(page);
        if (viewport.inset)
          await page.evaluate((inset) => {
            for (const [key, value] of Object.entries(inset))
              document.documentElement.style.setProperty(
                `--safe-${key}`,
                `${value}px`,
              );
          }, viewport.inset);
        if (inParty) await sayParty(page, PARTY_OF_THREE);
        await expect(
          page.locator(inParty ? "#plaza-party-bar" : "#plaza-party-invite"),
        ).toBeVisible();
        await page.evaluate(
          async ([module, words]) => {
            const { toast } = await import(/* @vite-ignore */ module!);
            toast(words, undefined, "top");
          },
          [
            `/@fs${resolve("apps/client/src/app/toast.ts")}`,
            MESSAGES[lang]["settings.graphics.lowered.plaza"]!,
          ],
        );
        await expect(page.locator("#toast.show")).toBeVisible();
        await settle(page);
        const seen = await page.evaluate(() => {
          const box = (el: Element) => {
            const { left, top, right, bottom } = el.getBoundingClientRect();
            return { left, top, right, bottom };
          };
          const toast = document.getElementById("toast")!;
          return {
            toast: box(toast),
            clipped: toast.scrollWidth > toast.clientWidth + 1,
            hud: [
              ...document.querySelectorAll(
                "#hub-scenes, #plaza-party-bar, .plaza-layer :is(.pz-round, .pz-act, .pz-event, .pz-clock, .pz-quests)",
              ),
            ]
              .filter((el) => el.checkVisibility())
              .map((el) => ({ id: el.id || el.className, ...box(el) })),
          };
        });
        for (const b of seen.hud)
          expect(
            Math.max(
              b.left - seen.toast.right,
              seen.toast.left - b.right,
              b.top - seen.toast.bottom,
              seen.toast.top - b.bottom,
            ),
            `the line and ${b.id}`,
          ).toBeGreaterThanOrEqual(GAP);
        expect(seen.clipped).toBe(false);
        // The camera keeps you in the middle; your head starts about 20 px
        // above it, with your name over it.
        expect(seen.toast.bottom).toBeLessThan(viewport.height / 2 - 40);
        await snap(
          page,
          info,
          `plaza-auto-low-${size}-${lang}${inParty ? "-party" : ""}`,
        );
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
  }
