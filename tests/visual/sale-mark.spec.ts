import { expect, test, type Page } from "@playwright/test";
import { openLobby, settle, skipTour, snap } from "./helpers";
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
const TAB = '[data-ui-section="today"]';
const TAB_MARK = `${TAB} .lobby-badge.is-sale:not(.is-gone)`;

/** The mark is whole on screen and covers no icon and no word. */
async function expectClear(page: Page, mark: string, label: string) {
  const over = await page.locator(mark).evaluate((el, label) => {
    const m = el.getBoundingClientRect();
    const host = el.closest("button")!;
    const nav = host.closest(".lobby-rail, .ui-tabs")!;
    const meets = (r: DOMRect) =>
      r.width > 0 &&
      Math.min(r.right, m.right) - Math.max(r.left, m.left) > 0.5 &&
      Math.min(r.bottom, m.bottom) - Math.max(r.top, m.top) > 0.5;
    const out: string[] = [];
    if (m.left < 0 || m.right > innerWidth || m.top < 0)
      out.push(`${label}: off the screen`);
    const row = host.closest(".ui-tabs")?.getBoundingClientRect();
    if (row && (m.left < row.left || m.top < row.top))
      out.push(`${label}: cut by its row`);
    for (const icon of nav.querySelectorAll("svg"))
      if (meets(icon.getBoundingClientRect())) out.push(`${label}: an icon`);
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
  }, label);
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

for (const lang of LANGS)
  test(`the mark covers no word in ${lang} (667x375)`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await page.addInitScript(
        (l) => localStorage.setItem("ea-locale", l),
        lang,
      );
      await shopServer(page);
      await skipTour(page);
      await openLobby(page);
      await settle(page);
      await expectClear(page, MARK, "the rail");
      await snap(page, info, `sale-mark-rail-${lang}`);
      // In by another door: the Shop is open, its Today tab not yet seen.
      await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
      await page.click(".fit-more, [data-fit-more]");
      await settle(page);
      if (await page.locator(`${TAB}[aria-selected="false"]`).count()) {
        await expectClear(page, TAB_MARK, "the tab");
        await snap(page, info, `sale-mark-tab-${lang}`);
      }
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
