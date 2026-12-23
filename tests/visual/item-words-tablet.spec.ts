import { expect, test, type Page } from "@playwright/test";
import { LOCALES } from "../../apps/client/src/i18n/all";
import { openLobby, openWardrobe, settle, snap } from "./helpers";
import {
  fighterWords,
  FOOT,
  itemWords,
  type ItemWords,
  SLOT,
  STAGE,
  TILE,
  wordProblems,
  type WordPlace,
} from "./item-words";

// The Wardrobe and the Shop on a tablet held sideways and on a desktop: what
// a tile, a slot, the stage and the Shop's bar say reads in full for all the
// Shop sells. At 1024x768 a Wardrobe tile was 91 px wide: it cut "MYTHICAL",
// ran "Equipped" to its edge and cut 49 of the 554 names in English and 158
// in Vietnamese (23 Dec 2026); the stage, one line at every size, cut 62.
const SIZES = [
  { width: 1024, height: 768 },
  { width: 1133, height: 744 },
  { width: 1180, height: 820 },
  { width: 1366, height: 1024 },
  { width: 1440, height: 900 },
];
/** One of each rarity band's length, and the longest aura in every language. */
const OWNED = ["candy-aura", "borealis-aura", "music-aura"];

/** Bands, states ("Equipped") and prices that leave their tile's padding. */
const outOfTheirTile = (page: Page) =>
  page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>(
        ".fit-grid .ui-tile > :is(.ui-rarity:not(.is-none), .ui-tile-foot)",
      ),
    ]
      .filter((e) => {
        const words = document.createTreeWalker(e, NodeFilter.SHOW_TEXT),
          range = document.createRange(),
          box = e.getBoundingClientRect(),
          { paddingRight } = getComputedStyle(e);
        while (words.nextNode()) {
          // A 1 px box holds words only for a screen reader ("coins").
          if (words.currentNode.parentElement!.offsetWidth <= 1) continue;
          range.selectNodeContents(words.currentNode);
          const { right } = range.getBoundingClientRect();
          if (right > box.right - parseFloat(paddingRight) + 0.5) return true;
        }
        return false;
      })
      .map((e) => e.textContent!.trim()),
  );

for (const { id: lang } of LOCALES)
  test(`the Wardrobe's and the Shop's names read in full on a tablet and a desktop (${lang})`, async ({
    browser,
  }, info) => {
    test.setTimeout(240_000);
    const context = await browser.newContext({
      viewport: SIZES[0],
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await page.addInitScript(
        ({ lang, owned }) => {
          localStorage.setItem("ea-locale", lang);
          (window as { __economyPatch?: object }).__economyPatch = { owned };
        },
        { lang, owned: OWNED },
      );
      const errors = await openLobby(page);
      const words = itemWords(lang);
      const check = async (
        screen: string,
        places: Record<string, [WordPlace, ItemWords[]]>,
      ) => {
        for (const size of SIZES) {
          await page.setViewportSize(size);
          await settle(page);
          const at = `${screen} ${size.width}x${size.height}`;
          for (const [name, [place, shown]] of Object.entries(places))
            expect
              .soft(await wordProblems(page, place, shown), `${at}: ${name}`)
              .toEqual([]);
          expect
            .soft(await outOfTheirTile(page), `${at}: in a tile`)
            .toEqual([]);
          await snap(page, info, `item-words-${screen}-${lang}-${size.width}`);
        }
        await page.setViewportSize(SIZES[0]);
      };

      await openWardrobe(page);
      await page.click('.fit-room [data-fit-slot="aura"]');
      await page.click('.fit-room [data-ui-item="borealis-aura"]');
      await check("wardrobe", {
        tile: [TILE, words],
        slot: [SLOT, words],
        stage: [STAGE, words],
        bar: [FOOT, fighterWords()],
      });

      await page.click('.lobby-rail [data-lobby-action="shop"]');
      const shop = page.locator(".fit-room[data-fit-mode='shop']");
      await expect(shop).toBeVisible();
      await shop.locator("[data-ui-section='skins']").click();
      await shop.locator(".fit-grid .ui-tile[data-rarity]").first().click();
      await check("shop", { tile: [TILE, words], bar: [FOOT, words] });
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
