/** What the game says about its graphics: the line when Auto turns them down
 * (in a fight's break, in the Plaza) and Settings' own notes (README.md). */
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  exposeBattleGame,
  openHub,
  openPlayPanel,
  openPlaza,
  pushUntilBattle,
  settle,
  skipTour,
  startPractice,
} from "../../tests/visual/helpers";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { SIZES, isPhone, wanted } from "./player";

const OUT = resolve(process.env.OUT ?? "cosmetic-levels");
const LANGS = wanted<Locale>("LANGS", [
  "en",
  "vi",
  "es",
  "zh-Hans",
  "ja",
  "ko",
]);

/** Settings' notes show where there is room for them: not on a phone. */
const DESKTOP = { width: 1440, height: 900 };

/** Frames that each spend `ms` in script, as on a slow phone. */
const slow = (page: Page, ms: number) =>
  page.evaluate((ms) => {
    const w = window as any;
    w.__busy = ms > 0;
    const burn = () => {
      if (!w.__busy) return;
      const t = performance.now();
      while (performance.now() - t < ms);
      requestAnimationFrame(burn);
    };
    if (ms > 0) requestAnimationFrame(burn);
  }, ms);

for (const lang of LANGS)
  for (const size of [...SIZES, DESKTOP]) {
    const phone = isPhone(size);
    const shot = (page: Page, name: string) =>
      page.screenshot({
        path: join(OUT, `${name}__${lang}__${size.width}.png`),
      });
    const open = async (
      browser: import("@playwright/test").Browser,
      graphics: "auto" | "low",
    ) => {
      mkdirSync(OUT, { recursive: true });
      const context = await browser.newContext({
        viewport: size,
        deviceScaleFactor: 2,
        isMobile: phone,
        hasTouch: phone,
      });
      const page = await context.newPage();
      page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
      await page.addInitScript(
        ([lang, graphics]) => {
          localStorage.setItem("ea-locale", lang!);
          (window as any).__graphicsAuto = graphics === "auto";
          if (graphics !== "auto") localStorage.setItem("ea-graphics", "low");
          // The Plaza has taken its first step back already.
          localStorage.setItem("ea-plaza-soft", "1");
        },
        [lang, graphics],
      );
      await skipTour(page);
      return page;
    };
    const says = (page: Page, key: string) =>
      expect(
        page.getByText((MESSAGES[lang] as Record<string, string>)[key]!),
      ).toBeVisible({ timeout: 60_000 });

    test(`fight's break in ${lang}, ${size.width}`, async ({ browser }) => {
      const page = await open(browser, "auto");
      await exposeBattleGame(page, "__battle");
      await openHub(page);
      await page.evaluate(() =>
        (window as any).__room("practice", {
          arena: "classic",
          pos: [900, 640, 1300, 640],
        }),
      );
      await openPlayPanel(page);
      await startPractice(page);
      await pushUntilBattle(page);
      const push = (phase: string) =>
        page.evaluate((phase) => {
          const w = window as any;
          w.__snap.phase = phase;
          w.__snap.remaining = 60;
          w.__push();
        }, phase);
      await push("playing");
      await slow(page, 60);
      await expect
        .poll(
          () =>
            page.evaluate(
              () =>
                (window as any).__battle.scene.getScene("arena").lowered.from,
            ),
          { timeout: 60_000 },
        )
        .toBeTruthy();
      await slow(page, 0);
      await push("intermission");
      await says(page, "settings.graphics.lowered.battle");
      await page.waitForTimeout(500);
      await shot(page, "notice-battle");
      await page.context().close();
    });

    test(`Plaza in ${lang}, ${size.width}`, async ({ browser }) => {
      const page = await open(browser, "auto");
      await openPlaza(page);
      await slow(page, 40);
      await says(page, "settings.graphics.lowered.plaza");
      await slow(page, 0);
      await page.waitForTimeout(300);
      await shot(page, "notice-plaza");
      await page.context().close();
    });

    for (const graphics of ["auto", "low"] as const)
      test(`Settings on ${graphics} in ${lang}, ${size.width}`, async ({
        browser,
      }) => {
        const page = await open(browser, graphics);
        await openHub(page);
        await page.locator("#home-settings").click();
        await settle(page);
        await page.locator('[data-settings-tab="game"]').click();
        await settle(page);
        await shot(page, `settings-${graphics}`);
        await page.context().close();
      });
  }
