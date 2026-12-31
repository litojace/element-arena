import { expect, test } from "@playwright/test";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";
import { openHub, openRaidHall, settle, skipTour } from "./helpers";

// A boss page's masthead: its name, then the page's tabs in the middle of the
// screen. With long tab words the room left of the tabs is short, and on a
// 1024 px screen in Vietnamese the tabs covered the end of "Lumiwick" (28
// December). Every boss's name ends before the tabs begin.
const LANGUAGES = ["en", "vi", "es", "zh-Hans", "ja", "ko"];
const SIZES = [
  // Just over the narrow layout (900 px).
  { width: 920, height: 700 },
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
];
/** The least space between a name's last letter and the tabs. */
const GAP = 8;

for (const size of SIZES)
  for (const lang of LANGUAGES)
    test(`every boss's name is clear of the tabs in ${lang}, ${size.width}x${size.height}`, async ({
      browser,
    }) => {
      const context = await browser.newContext({ viewport: size });
      try {
        const page = await context.newPage();
        await skipTour(page);
        // As `?lang=` leaves it (i18n/index.ts): the language kept.
        await page.addInitScript(
          (id) => localStorage.setItem("ea-locale", id),
          lang,
        );
        await openHub(page);
        await openRaidHall(page);
        const gaps: Record<string, number> = {};
        for (const boss of RAID_BOSS_ORDER) {
          await page.click(`[data-raid-card="${boss}"]`);
          await expect(page.locator(".rh-room .rs-title")).toBeVisible();
          await settle(page);
          const [name, gap, room] = await page.evaluate(() => {
            const title = document.querySelector(".rh-room .rs-title")!;
            const tabs = document.querySelector(".rh-room .rs-switch > *")!;
            // The letters themselves: the title's box can be shorter.
            const letters = document.createRange();
            letters.selectNodeContents(title);
            const page = document.querySelector(".rh-room .rs-head")!;
            const right = page.getBoundingClientRect().right;
            return [
              title.textContent ?? "",
              tabs.getBoundingClientRect().left -
                letters.getBoundingClientRect().right,
              right - tabs.getBoundingClientRect().right,
            ] as const;
          });
          gaps[name] = Math.round(gap);
          expect(room, `${name}, the tabs inside the page`).toBeGreaterThan(0);
          await page.click(".rh-room [data-raid-back]");
        }
        expect(Object.keys(gaps)).toHaveLength(RAID_BOSS_ORDER.length);
        for (const [name, gap] of Object.entries(gaps))
          expect(gap, `${name}, px to the tabs`).toBeGreaterThanOrEqual(GAP);
      } finally {
        await context.close();
      }
    });
