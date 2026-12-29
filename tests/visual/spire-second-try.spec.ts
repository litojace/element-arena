import { expect, test, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import {
  box,
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  skipTour,
  snap,
} from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, setInsets } from "./ui-measure";

// The climb's one second try on the screen (spire-second-try.ts): its mark by
// the floor's line in the HUD, whole then spent, and the countdown that says the floor
// starts over, in every language, on phones held sideways and a desktop.
const LANGS: Locale[] = ["en", "vi", "es", "zh-Hans", "ja", "ko"];
const PHONES = [
  { width: 667, height: 375, inset: false },
  { width: 844, height: 390, inset: false },
  { width: 852, height: 393, inset: true },
];
const DESKTOP = [{ width: 1440, height: 900, inset: false }];

/** Back to the hub's room with a new climb at this stage. */
async function climb(page: Page, stage: string) {
  await page.evaluate(
    (stage) => (window as any).__room("spire", { floor: 3, seats: 2, stage }),
    stage,
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
}

for (const lang of LANGS)
  for (const phone of [true, false])
    test(`the second try in ${lang} on a ${phone ? "phone" : "desktop"}`, async ({
      browser,
    }, info) => {
      test.setTimeout(180_000);
      const sizes = phone ? PHONES : DESKTOP;
      const context = await browser.newContext({
        viewport: { width: sizes[0].width, height: sizes[0].height },
        isMobile: phone,
        hasTouch: phone,
      });
      try {
        const page = await context.newPage();
        await skipTour(page);
        await page.addInitScript(
          ({ id, look }) => {
            localStorage.setItem("ea-locale", id);
            localStorage.setItem("try-look", look);
          },
          { id: lang, look: process.env.TRY_LOOK ?? "words" },
        );
        const errors = await openHub(page);
        const words = MESSAGES[lang];
        await climb(page, "again");
        const overlay = page.locator("#arena-overlay.is-countdown");
        for (const size of sizes) {
          await page.setViewportSize({
            width: size.width,
            height: size.height,
          });
          if (size.inset) await setInsets(page, ISLAND);
          await expect(overlay).toContainText(words["spire.again.title"]);
          await expect(overlay.locator(".spire-again")).toContainText(
            words["spire.again.only"],
          );
          const name = `second-try-${lang}-${size.width}x${size.height}`;
          await snap(page, info, `${name}-again`);
          await expectMarksWhole(page, name);
          // The words, the number and the reason: one under the other, whole.
          const [title, number, why] = [
            await box(page, ".spire-again-title, .spire-ticket"),
            // The digit itself: its line box reaches past it (line-height).
            await box(page, "#arena-overlay.is-countdown h2"),
            await box(page, "#arena-overlay .spire-again"),
          ];
          expect(title.y).toBeGreaterThanOrEqual(0);
          expect(number.y + number.height).toBeGreaterThan(
            title.y + title.height,
          );
          expect(why.y).toBeGreaterThanOrEqual(number.y + number.height - 2);
          await expect(overlay.locator(".live-countdown")).toHaveText("5");
          expect(why.y + why.height).toBeLessThanOrEqual(size.height);
        }
        // The floor again: the mark says the try is spent.
        const mark = page.locator("#raid-hud .spire-try");
        await page.evaluate(() => (window as any).__spireStep(6.5));
        await expect(mark).toHaveAttribute("data-try", "used");
        await expect(mark).toHaveAttribute(
          "aria-label",
          words["spire.again.markUsed"],
        );
        await snap(
          page,
          info,
          `second-try-${lang}-${phone ? "phone" : "desktop"}-spent`,
        );
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

for (const lang of LANGS)
  test(`the briefing and the waiting mark in ${lang}`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await skipTour(page);
      await page.addInitScript(
        ({ id, look }) => {
          localStorage.setItem("ea-locale", id);
          localStorage.setItem("try-look", look);
        },
        { id: lang, look: process.env.TRY_LOOK ?? "words" },
      );
      const errors = await openHub(page);
      const words = MESSAGES[lang];
      await climb(page, "briefing");
      const rules = page.locator("#arena-overlay .spire-rules");
      await expect(rules).toContainText(words["spire.brief.secondTry"]);
      await rules.scrollIntoViewIfNeeded();
      await snap(page, info, `second-try-${lang}-briefing`);
      await page.evaluate(() => {
        const w = window as any;
        for (const p of w.__spireArena.heroes())
          w.__spireArena.acknowledgeInstructions(p.id);
        w.__spireStep(5);
      });
      const mark = page.locator("#raid-hud .spire-try");
      await expect(mark).toHaveAttribute("data-try", "ready");
      await expect(mark).toHaveAttribute(
        "aria-label",
        words["spire.again.markReady"],
      );
      await snap(page, info, `second-try-${lang}-ready`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
