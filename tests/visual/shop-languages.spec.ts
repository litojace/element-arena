import { expect, test, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { openLobby, settle, skipTour, snap } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
import { shopServer } from "./shop-server";
import { expectNewInShop, pinShopClock } from "./shop-clock";

// The Shop's items in Vietnamese, Spanish, Chinese, Japanese and Korean
// (i18n/areas/shop/): Today's deal and tiles, every champion's skins, the
// collections and their sets, on the smallest phone held sideways and with
// the Dynamic Island. Every item's name reads whole: a tile's name in its
// two lines, the deal's and the stage's in theirs, nothing cut short.
const LANGS: Locale[] = ["vi", "es", "zh-Hans", "ja", "ko"];
const SIZES = [
  { width: 667, height: 375, island: false },
  { width: 852, height: 393, island: true },
];
const label = (s: (typeof SIZES)[number]) =>
  `${s.width}x${s.height}${s.island ? "-island" : ""}`;

/** Item names cut short or spilling out of their box, in the Shop. */
async function cut(page: Page) {
  await settle(page);
  return page.evaluate(() =>
    Array.from(
      document.querySelectorAll<HTMLElement>(
        ".fit-room :is(.ui-tile-name, .ui-tile-sub, .fit-deal-name, .fit-stage-name, .fit-slot b, .fit-bundle b, .ui-title)",
      ),
    )
      .filter((e) => {
        const r = e.getBoundingClientRect();
        if (!r.width || !r.height) return false;
        // Off to the side of a row that scrolls: measured when it shows.
        if (r.right < 0 || r.left > innerWidth) return false;
        // A name clamped to two lines is cut when a third line hides under
        // the clip: half a line over, not the few pixels letters' marks
        // rise above a tight line (English's two-line names do that too).
        const s = getComputedStyle(e);
        const clips = s.overflowY !== "visible";
        const line = parseFloat(s.lineHeight) || parseFloat(s.fontSize);
        return (
          (clips && e.scrollHeight > e.clientHeight + line / 2) ||
          e.scrollWidth > e.clientWidth + 1
        );
      })
      .map((e) => `${e.className || e.tagName}: ${e.textContent!.trim()}`),
  );
}

for (const lang of LANGS)
  for (const size of SIZES)
    test(`Shop items in ${lang} read whole at ${label(size)}`, async ({
      browser,
    }, info) => {
      test.setTimeout(150_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: true,
        hasTouch: true,
      });
      try {
        const page = await context.newPage();
        await skipTour(page);
        await page.addInitScript((lang) => {
          localStorage.setItem("ea-locale", lang);
        }, lang);
        // Today's "New in the Shop" follows the Shop's clock: measure the same
        // page whatever the date (issue #1200).
        await pinShopClock(page);
        await shopServer(page, { balance: 900 });
        const errors = await openLobby(page);
        if (size.island) await setInsets(page, ISLAND);
        const m = MESSAGES[lang] as Record<string, string>;
        const name = (s: string) => `shop-${lang}-${s}-${label(size)}`;

        await page.click('.lobby-rail [data-lobby-action="shop"]');
        await expect(page.locator(".fit-room")).toBeVisible();
        await expectNewInShop(page);
        await settle(page);
        await snap(page, info, name("today"));
        expect.soft(await cut(page), "Today").toEqual([]);

        // Skins: a champion's whole row, then a skin in the stage.
        await page.click('[data-ui-section="skins"]');
        await expect(page.locator(".fit-room .ui-tile").first()).toBeVisible();
        await settle(page);
        await snap(page, info, name("skins"));
        expect.soft(await cut(page), "Skins").toEqual([]);
        const tile = page.locator(".fit-room .ui-tile[data-ui-item]").nth(1);
        await tile.click();
        // On a phone the stage shows the skin without its name.
        await expect(tile).toHaveAttribute("aria-pressed", "true");
        await settle(page);
        await snap(page, info, name("skins-picked"));
        expect.soft(await cut(page), "Skins, one picked").toEqual([]);

        // Collections: the sets, a collection's name in its own words.
        await page.click('[data-ui-section="collections"]');
        await expect(page.locator(".fit-room")).toContainText(
          m["shop.collection.candy"],
        );
        await settle(page);
        await snap(page, info, name("collections"));
        expect.soft(await cut(page), "Collections").toEqual([]);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
