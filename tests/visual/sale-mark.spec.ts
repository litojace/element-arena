import { expect, test, type Page } from "@playwright/test";
import { openLobby, openPlaza, settle, skipTour, snap } from "./helpers";
import { shopServer } from "./shop-server";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// "−20%" on the way to the Shop's sale (docs/new-marks.md, "The sale mark"):
// on the Lobby's Shop button until the Shop is opened that day, on the Today
// tab until that tab is, and nowhere else.

const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 844, height: 390, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];
const LANGS = ["en", "vi", "es", "zh-Hans", "ja", "ko"];
const SHOP = '.lobby-rail [data-lobby-action="shop"]';
const MARK = `${SHOP} .lobby-badge.is-sale:not(.is-gone)`;
const WARDROBE_MARK =
  '.lobby-rail [data-lobby-action="wardrobe"] .way-new:not(.is-gone)';
const PLACE_MARK = '[data-fit-place="shop"] .lobby-badge.is-sale:not(.is-gone)';
const TAB = '[data-ui-section="today"]';
const TAB_MARK = `${TAB} .lobby-badge.is-sale:not(.is-gone)`;

/** The mark is whole on screen and covers no icon and no word. */
async function expectClear(
  page: Page,
  mark: string,
  label: string,
  /** What it must keep clear of: a news square sits on its own icon. */
  of: "all" | "words" = "all",
) {
  const over = await page.locator(mark).evaluate(
    (el, [label, of]) => {
      // Its ink edge is 1.5 px wide, and a hair of air past that.
      const CLEAR = 2;
      const m = el.getBoundingClientRect();
      const host = el.closest("button")!;
      const nav = host.closest(".lobby-rail, .fit-places, .ui-tabs")!;
      const meets = (r: DOMRect, clear = CLEAR) =>
        r.width > 0 &&
        Math.min(r.right, m.right) - Math.max(r.left, m.left) > -clear &&
        Math.min(r.bottom, m.bottom) - Math.max(r.top, m.top) > -clear;
      const out: string[] = [];
      if (m.left < 0 || m.right > innerWidth || m.top < 0)
        out.push(`${label}: off the screen`);
      const row = host.closest(".ui-tabs")?.getBoundingClientRect();
      if (row && (m.left < row.left || m.top < row.top))
        out.push(`${label}: cut by its row`);
      const column = host.closest(".fit-places")?.getBoundingClientRect();
      if (column && (m.right > column.right - CLEAR || m.top < column.top))
        out.push(`${label}: cut by its column`);
      // The chosen tab leans: its top left corner is the nearest to the mark.
      const chosen = host.nextElementSibling;
      if (row && chosen?.matches('[aria-selected="true"]')) {
        const c = chosen.getBoundingClientRect();
        const lean = c.height * Math.tan(Math.PI / 18);
        if (m.right > c.left + lean - CLEAR)
          out.push(`${label}: the chosen tab`);
      }
      for (const icon of of === "all" ? nav.querySelectorAll("svg") : [])
        // (Its box has the drawing's own air round it.)
        if (meets(icon.getBoundingClientRect(), 0))
          out.push(`${label}: an icon`);
      const walker = document.createTreeWalker(nav, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const text = walker.currentNode as Text;
        if (!text.data.trim() || el.contains(text)) continue;
        if (text.parentElement!.closest(".sr-only, .lobby-badge")) continue;
        const range = document.createRange();
        range.selectNodeContents(text);
        const size = parseFloat(getComputedStyle(text.parentElement!).fontSize);
        // The letters, not the line's own air above and below them.
        const r = range.getBoundingClientRect();
        const air = Math.max(0, (r.height - size * 0.9) / 2);
        if (meets(new DOMRect(r.x, r.y + air, r.width, r.height - 2 * air)))
          out.push(`${label}: the word ${text.data}`);
      }
      return out;
    },
    [label, of] as const,
  );
  expect(over).toEqual([]);
}

for (const size of SIZES)
  test(`the sale's trail ends at its tab (${size.width}x${size.height})`, async ({
    browser,
  }, info) => {
    test.setTimeout(240_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await shopServer(page);
      await skipTour(page);
      const errors = await openLobby(page);
      if (size.island) await setInsets(page, ISLAND);
      await expect(page.locator(MARK)).toBeVisible();
      await expect(page.locator(SHOP)).toHaveAttribute(
        "aria-label",
        "Shop, 20% off today",
      );
      await settle(page);
      await expectClear(page, MARK, "the rail");
      expect(
        await layoutProblems(page, {
          inset: size.island ? ISLAND : undefined,
          phone: size.phone,
        }),
      ).toEqual([]);
      await snap(page, info, `sale-mark-lobby-${size.width}`);
      // The Shop opens on Today: both steps are done at once.
      await page.click(SHOP);
      await expect(page.locator(".fit-room")).toBeVisible();
      await expect(page.locator(MARK)).toHaveCount(0);
      await expect(page.locator(SHOP)).toHaveAttribute("aria-label", "Shop");
      await page.click('[data-ui-section="skins"]');
      await expect(page.locator(TAB_MARK)).toHaveCount(0);
      // The same day again: nothing.
      await openLobby(page);
      await expect(page.locator(SHOP)).toBeVisible();
      await expect(page.locator(MARK)).toHaveCount(0);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

for (const size of [SIZES[0], SIZES[3]])
  for (const lang of LANGS)
    test(`the mark covers no word in ${lang} (${size.width}x${size.height})`, async ({
      browser,
    }, info) => {
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        await page.addInitScript(
          (l) => localStorage.setItem("ea-locale", l),
          lang,
        );
        // Something new waits in the Wardrobe too: its mark is clear as well.
        await shopServer(page, {
          owned: ["voltkit-midnight"],
          fresh: ["voltkit-midnight"],
        });
        await skipTour(page);
        await openLobby(page);
        await settle(page);
        await expect(page.locator(WARDROBE_MARK)).toBeVisible();
        await expectClear(page, MARK, "the rail");
        await expectClear(page, WARDROBE_MARK, "the Wardrobe's", "words");
        await snap(page, info, `sale-mark-rail-${lang}-${size.width}`);
        // In by another door: the Shop is open, its Today tab not yet seen.
        await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
        await page.click("[data-fit-more]");
        await settle(page);
        await expect(
          page.locator(`${TAB}[aria-selected="false"]`),
        ).toBeVisible();
        await expectClear(page, TAB_MARK, "the tab");
        await snap(page, info, `sale-mark-tab-${lang}-${size.width}`);
        // Seen, it fades where it stands: no tab moves.
        const tabs = () =>
          page
            .locator(".fit-room .ui-tabs > button")
            .evaluateAll((all) =>
              all.map((b) => Math.round((b as HTMLElement).offsetLeft)),
            );
        const before = await tabs();
        await page.click(TAB);
        await page.click('[data-ui-section="skins"]');
        await settle(page);
        await expect(page.locator(TAB_MARK)).toHaveCount(0);
        expect(await tabs()).toEqual(before);
      } finally {
        await context.close();
      }
    });

for (const size of [SIZES[0], SIZES[3]])
  test(`over the Plaza the Shop's tab carries it beside the Wardrobe (${size.width}x${size.height})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await shopServer(page);
      await skipTour(page);
      await openPlaza(page);
      await page.click("#account-coins");
      await expect(page.locator(".fit-room")).toBeVisible();
      // The next day's deal comes while it is open: this one is old.
      await page.evaluate(() => {
        for (const key of Object.keys(localStorage))
          if (key.startsWith("ea-sale-seen:"))
            localStorage.setItem(key, "yesterday:deal");
      });
      await page.click('[data-fit-place="wardrobe"]');
      await settle(page);
      await expect(page.locator(PLACE_MARK)).toBeVisible();
      await expectClear(page, PLACE_MARK, "the Shop's tab");
      await snap(page, info, `sale-mark-plaza-${size.width}`);
    } finally {
      await context.close();
    }
  });

test("owned already: no mark", async ({ page }) => {
  await shopServer(page, { owned: ["cindrake-blue-flame"] });
  await skipTour(page);
  await openLobby(page);
  await settle(page);
  await expect(page.locator(MARK)).toHaveCount(0);
});
