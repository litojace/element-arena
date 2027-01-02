import { expect, test, type Page } from "@playwright/test";
import { LOCALES } from "../../apps/client/src/i18n/all";
import { openLobby, openWardrobe, settle, snap } from "./helpers";
import {
  fighterWords,
  FOOT,
  fullestOutfit,
  itemWords,
  type ItemWords,
  slotOf,
  smallPrint,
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

/** What the bar says that runs under its buttons. */
const underTheButtons = (page: Page) =>
  page.evaluate(() => {
    const bar = document.querySelector(
        ".ui-panel-host:not([data-ui-parked]) > .fit-room:not([data-ui-leaving]) .ui-panel-foot",
      )!,
      { left } = bar.querySelector(".ui-actions")!.getBoundingClientRect();
    return [...bar.querySelectorAll(".fit-foot-art, .fit-foot-text > *")]
      .filter((e) => {
        const box = e.getBoundingClientRect();
        // (A note that doesn't fit is hidden past the text's own box.)
        const text = e.closest(".fit-foot-text")?.getBoundingClientRect();
        return (
          box.width && box.right > left && !(text && box.left >= text.right)
        );
      })
      .map((e) => e.className);
  });

/** The bar's two buttons as drawn (a gold one's block is its ::before). */
const twoButtons = (page: Page) =>
  page.evaluate(() => {
    const bar = document.querySelector(
        ".ui-panel-host:not([data-ui-parked]) > .fit-room:not([data-ui-leaving]) .ui-panel-foot",
      )!,
      { left } = bar.getBoundingClientRect(),
      drawn = [...bar.querySelectorAll(".ui-actions > .ui-btn")].map((b) => {
        const box = b.getBoundingClientRect(),
          block = getComputedStyle(b, "::before"),
          own = block.content !== "none";
        return {
          left: box.left - left - parseFloat(getComputedStyle(bar).paddingLeft),
          width: Math.round(box.width),
          top: box.top + (own ? parseFloat(block.top) : 0),
          bottom: box.bottom - (own ? parseFloat(block.bottom) : 0),
        };
      });
    const cart = bar.querySelector(".fit-cart-toggle"),
      gap = parseFloat(getComputedStyle(bar.querySelector(".ui-actions")!).gap);
    return {
      count: drawn.length,
      sameSize:
        new Set(
          drawn.map(({ top, bottom, width }) => `${top} ${bottom} ${width}`),
        ).size === 1,
      /** Empty bar left of the first one, past the item's cart button. */
      spare: Math.round(
        drawn[0].left - (cart ? cart.getBoundingClientRect().width + gap : 0),
      ),
    };
  });

// The Wardrobe's last tile, "ショップでもっと": Chrome's phrases split もっと
// ("more") into も and っと, and Safari breaks between any two letters.
test("the more-in-the-Shop tile keeps もっと whole (ja)", async ({
  browser,
}, info) => {
  const context = await browser.newContext({
    viewport: SIZES[0],
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await page.addInitScript(() => localStorage.setItem("ea-locale", "ja"));
    const errors = await openLobby(page);
    await openWardrobe(page);
    const name = page.locator(".fit-room .fit-more .ui-tile-name");
    for (const breaking of ["", "normal"])
      for (const size of [
        ...SIZES,
        { width: 844, height: 390 },
        { width: 667, height: 375 },
      ]) {
        await page.setViewportSize(size);
        await settle(page);
        const rows = await name.evaluate((e, breaking) => {
          e.style.wordBreak = breaking;
          const text = e.firstChild as Text,
            range = document.createRange(),
            start = text.data.search(/も\u2060?っ\u2060?と/);
          if (start < 0) throw new Error(`No もっと in "${text.data}"`);
          range.setStart(text, start);
          range.setEnd(text, text.length);
          return new Set(
            [...range.getClientRects()].map((r) => Math.round(r.top)),
          ).size;
        }, breaking);
        expect.soft(rows, `${size.width}, word-break "${breaking}"`).toBe(1);
        await name.scrollIntoViewIfNeeded();
        if (!breaking)
          await snap(page, info, `item-words-more-ja-${size.width}`);
      }
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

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
      const textOf = (selector: string) =>
        page
          .locator(
            `.ui-panel-host:not([data-ui-parked]) > .fit-room:not([data-ui-leaving]) ${selector}`,
          )
          .evaluate((e) => e.textContent!);
      const check = async (
        screen: string,
        places: Record<string, [WordPlace, ItemWords[]]>,
        print: () => Promise<Record<string, string[]>>,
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
          for (const [selector, lines] of Object.entries(await print())) {
            const { partly, whole } = await smallPrint(page, selector, lines);
            expect.soft(partly, `${at}: ${selector} in part`).toEqual([]);
            if (size.width >= 1366)
              expect.soft(whole, `${at}: ${selector} shown`).toBeGreaterThan(0);
          }
          await snap(page, info, `item-words-${screen}-${lang}-${size.width}`);
        }
        await page.setViewportSize(SIZES[0]);
      };

      await openWardrobe(page);
      await page.click('.fit-room [data-fit-slot="aura"]');
      await page.click('.fit-room [data-ui-item="borealis-aura"]');
      await check(
        "wardrobe",
        {
          tile: [TILE, words],
          ...Object.fromEntries(
            ["champion", "aura", "entrance", "victory", "frame"].map(
              (slot): [string, [WordPlace, ItemWords[]]] => [
                `${slot} slot`,
                [slotOf(slot), words.filter((w) => w.slot === slot)],
              ],
            ),
          ),
          stage: [STAGE, words],
          bar: [FOOT, fighterWords()],
        },
        async () => {
          const note = await textOf(".fit-foot-text > .ui-note"),
            worn = words.find((w) => w.id === "borealis-aura")!.name;
          expect(note).toContain(worn);
          return {
            ".fit-hint": [await textOf(".fit-hint")],
            // One change with each item, and an outfit of many.
            ".fit-foot-text > .ui-note": [
              ...words.map((w) => note.replace(worn, w.name)),
              Array(5).fill(note).join(" · "),
            ],
          };
        },
      );

      // The longest word in every slot at once: still one row.
      for (const size of SIZES) {
        await page.setViewportSize(size);
        await settle(page);
        const at = `five long names, ${size.width}x${size.height}`,
          { rows, outside, room } = await fullestOutfit(page, words);
        expect.soft({ rows, outside }, at).toEqual({ rows: 1, outside: [] });
        expect
          .soft(room, `${at}: the skin's name to its frame`)
          .toBeGreaterThanOrEqual(3.9);
      }
      await page.setViewportSize(SIZES[0]);

      await page.click('.lobby-rail [data-lobby-action="shop"]');
      const shop = page.locator(".fit-room[data-fit-mode='shop']");
      await expect(shop).toBeVisible();
      await shop.locator("[data-ui-section='skins']").click();
      await shop.locator(".fit-grid .ui-tile[data-rarity]").first().click();
      await check(
        "shop",
        { tile: [TILE, words], bar: [FOOT, words] },
        async () => ({
          ".fit-foot-text > .ui-note": [
            await textOf(".fit-foot-text > .ui-note"),
          ],
        }),
      );
      // Not enough coins: Earn coins stands beside Buy.
      await shop
        .locator(".fit-grid .ui-tile[data-rarity='legendary']")
        .first()
        .click();
      for (const size of SIZES) {
        await page.setViewportSize(size);
        await settle(page);
        const at = `shop, two buttons, ${size.width}x${size.height}`;
        expect.soft(await underTheButtons(page), at).toEqual([]);
        const { count, sameSize, spare } = await twoButtons(page);
        expect.soft({ count, sameSize }, at).toEqual({
          count: 2,
          sameSize: true,
        });
        // No words beside them: the two share the bar.
        if (!(await shop.locator(".fit-foot-text").isVisible()))
          expect.soft(spare, `${at}: empty bar`).toBeLessThanOrEqual(1);
        if (await shop.locator(".fit-foot-text").isVisible())
          expect.soft(await wordProblems(page, FOOT, words), at).toEqual([]);
        await snap(page, info, `item-words-two-buttons-${lang}-${size.width}`);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
