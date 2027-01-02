import { expect, test } from "@playwright/test";
import { PLAZA_QUESTS } from "../../packages/shared/src/plaza";
import { openPlaza, settle } from "./helpers";
import { ISLAND, setInsets, type Insets } from "./ui-measure";

/*
 * The Plaza map's list in every language: a quest's reward is always whole,
 * its number and its coin, and so are its words ("+20" and its coin once
 * read "+2…" in Vietnamese on a desktop). The list opens on the story's row.
 */
const LANGS = ["en", "vi", "es", "zh-Hans", "ja", "ko"];
const SIZES: {
  width: number;
  height: number;
  phone: boolean;
  inset?: Insets;
}[] = [
  { width: 667, height: 375, phone: true },
  { width: 844, height: 390, phone: true },
  { width: 852, height: 393, phone: true, inset: ISLAND },
  { width: 1440, height: 900, phone: false },
];

for (const lang of LANGS)
  test(`every reward on the Plaza map is whole in ${lang}`, async ({
    browser,
  }) => {
    test.setTimeout(180_000);
    for (const size of SIZES) {
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        await page.addInitScript(
          (lang) => localStorage.setItem("ea-locale", lang),
          lang,
        );
        // The harness's player has used the Photo Spot: here every task is
        // still to do, so each one's line shows.
        await page.addInitScript(() => {
          let held: { quests: Record<string, { done: boolean }> };
          Object.defineProperty(window, "__plazaProgress", {
            get: () => held,
            set: (progress) => {
              held = progress;
              for (const q of Object.values(held.quests)) q.done = false;
            },
          });
        });
        await openPlaza(page);
        if (size.inset) await setInsets(page, size.inset);
        await page.click("#pz-map-btn");
        await settle(page);
        const seen = await page.locator("#pz-map-list").evaluate((list) => {
          const rows = [...list.querySelectorAll<HTMLElement>("button")],
            top = list.getBoundingClientRect();
          const first = rows[0]!.getBoundingClientRect();
          const cut: string[] = [];
          let rewards = 0;
          for (const row of rows) {
            const go = row.querySelector("i")!.getBoundingClientRect();
            const q = row.querySelector<HTMLElement>("small.q");
            if (q) {
              rewards++;
              const end = q.getBoundingClientRect().right;
              const reward = q.querySelector("em")?.getBoundingClientRect(),
                coin = q.querySelector("svg")!.getBoundingClientRect();
              if (!reward || reward.right > end + 0.5 || coin.right > end + 0.5)
                cut.push(`reward: ${q.textContent}`);
              if (coin.right > go.left) cut.push(`under Go: ${q.textContent}`);
            }
            for (const e of row.querySelectorAll<HTMLElement>("b, small, u"))
              if (e.scrollWidth > e.clientWidth + 1)
                cut.push(
                  `${e.tagName} ${e.scrollWidth - e.clientWidth} px: ${e.textContent}`,
                );
          }
          return {
            cut,
            rewards,
            first: rows[0]!.dataset.place,
            firstWhole:
              first.top >= top.top - 0.5 && first.bottom <= top.bottom + 0.5,
          };
        });
        const at = `${size.width}x${size.height}`;
        expect.soft(seen.cut, at).toEqual([]);
        expect(seen.rewards, at).toBe(PLAZA_QUESTS.length);
        expect(seen.first, at).toBe("story");
        expect(seen.firstWhole, at).toBe(true);
      } finally {
        await context.close();
      }
    }
  });
