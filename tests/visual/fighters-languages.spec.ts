import { expect, test, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { openLobby, settle, skipTour, snap } from "./helpers";
import { shopServer } from "./shop-server";
import { expectNewInShop, pinShopClock } from "./shop-clock";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";

// The roster, a fighter's page, its skill window and the fitting room (Shop
// and Wardrobe) in every language (i18n/areas/fighters/): what roster.spec
// and fitting-room.spec hold in English holds in Vietnamese, Spanish,
// Chinese, Japanese and Korean too. The shared layout rules find nothing;
// no tab, chip, tag, title or button label is cut off or ends in "…"; no
// button label breaks onto a third line. The smallest phone held sideways
// goes through every state; the Dynamic Island phone and a desktop through
// the main ones.
const LANGS = (process.env.FIGHTERS_LANGS?.split(",") ?? [
  "vi",
  "es",
  "zh-Hans",
  "ja",
  "ko",
]) as Locale[];
const SIZES = [
  { width: 667, height: 375, phone: true, island: false, every: true },
  { width: 852, height: 393, phone: true, island: true, every: false },
  { width: 1440, height: 900, phone: false, island: false, every: false },
];
type Size = (typeof SIZES)[number];
const label = (s: Size) => `${s.width}x${s.height}${s.island ? "-island" : ""}`;

/** Words that must read whole: a cut one is a problem. */
const WHOLE = [
  ".ui-tabs > button",
  ".ui-seg > button",
  ".ui-chip",
  ".ui-tag",
  ".ui-rarity",
  ".ui-element",
  ".ui-title",
  ".ui-kicker",
  ".ui-btn > span",
  ".roster-cd",
  ".roster-key",
  ".roster-stat > span",
  ".roster-range",
  ".roster-foot-range",
  ".roster-combo-tag",
  ".fit-slot > small",
  ".fit-foot-count",
  ".fit-section > .ui-h",
  ".fit-cart-title",
  ".ip-kicker",
  ".ip-kind",
  ".ip-reach-note",
].join(", ");

async function problems(page: Page, size: Size) {
  const inset = size.island ? ISLAND : undefined;
  const shared = await layoutProblems(page, { inset, phone: size.phone });
  await settle(page);
  const words = await page.evaluate((sel) => {
    const out: string[] = [];
    for (const e of Array.from(
      document.querySelectorAll<HTMLElement>(
        `:is(.ui-panel, .ui-modal, [data-item-preview]) :is(${sel})`,
      ),
    )) {
      const r = e.getBoundingClientRect();
      const s = getComputedStyle(e);
      if (!r.width || !r.height || s.display === "none") continue;
      if (s.visibility === "hidden") continue;
      // Hidden on purpose where there is no room (Mythic "Hall", the
      // order's words on a phone).
      if (e.closest(".fit-tab-more, .fit-sort-word")) continue;
      // Shop | Wardrobe's slanted blocks run their words a few pixels past
      // the box in English too, and they read whole (the screenshots).
      if (e.closest(".fit-head .ui-seg.is-display")) continue;
      // Words for screen readers only (the stage's icon buttons on phones).
      if (r.width <= 1.5 && r.height <= 1.5) continue;
      const text = (e.textContent ?? "").trim().slice(0, 40);
      if (!text) continue;
      if (
        e.scrollWidth >
        e.clientWidth +
          (getComputedStyle(e).textOverflow === "ellipsis" ? 0 : 1)
      )
        out.push(`cut: ${text} (${e.scrollWidth}/${e.clientWidth})`);
      // A button's label on three lines or more.
      if (e.matches(".ui-btn > span")) {
        const line = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.2;
        if (r.height > line * 2.5) out.push(`three lines: ${text}`);
      }
    }
    // The stage's words clear of its right-hand rail (a Mythical's
    // awakening stages, drawn over them): Spanish's "MANTÉN PARA COMPARAR"
    // ran under the I button and read "COMPARA" (667×375, 10 Dec).
    for (const tool of Array.from(
      document.querySelectorAll<HTMLElement>(
        ".fit-stage .fit-stage-tools > .ui-btn:not(.fit-awaken *)",
      ),
    )) {
      const r = tool.getBoundingClientRect();
      if (!r.width) continue;
      for (const rail of Array.from(
        document.querySelectorAll(
          ".fit-stage :is(.fit-awaken, .fit-stage-top)",
        ),
      )) {
        const b = rail.getBoundingClientRect();
        if (
          b.width &&
          r.right > b.left + 1 &&
          r.left < b.right - 1 &&
          r.bottom > b.top + 1 &&
          r.top < b.bottom - 1
        )
          out.push(
            `under the stage's rail: ${(tool.textContent ?? "").trim().slice(0, 40)}`,
          );
      }
    }
    // Tabs and switches whole inside their row (a row that runs out of
    // room hides its last tab under Close or off its edge).
    for (const row of Array.from(
      document.querySelectorAll<HTMLElement>(
        ":is(.ui-panel, .ui-modal) :is(.ui-tabs, .ui-seg)",
      ),
    )) {
      const box = row.getBoundingClientRect();
      if (!box.width) continue;
      const close = row
        .closest(".ui-panel-head, .ui-split-main, .ui-panel")
        ?.querySelector(".ui-close")
        ?.getBoundingClientRect();
      for (const b of Array.from(row.children) as HTMLElement[]) {
        const r = b.getBoundingClientRect();
        if (!r.width) continue;
        const text = (b.textContent ?? "").trim().slice(0, 40);
        if (r.left < box.left - 1 || r.right > box.right + 1)
          out.push(
            `out of its row: ${text} (${Math.round(Math.max(box.left - r.left, r.right - box.right))} px)`,
          );
        if (
          close &&
          r.right > close.left + 1 &&
          r.left < close.right - 1 &&
          r.top < close.bottom - 1 &&
          r.bottom > close.top + 1
        )
          out.push(`under Close: ${text}`);
      }
    }
    return out;
  }, WHOLE);
  return [...shared, ...words];
}

async function check(
  page: Page,
  size: Size,
  info: Parameters<typeof snap>[1],
  name: string,
) {
  const found = await problems(page, size);
  await expectMarksWhole(page, name);
  await snap(page, info, name);
  expect.soft(found, name).toEqual([]);
}

for (const lang of LANGS)
  for (const size of SIZES)
    test(`fighters and the fitting room in ${lang} fit at ${label(size)}`, async ({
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
        // Today's "New in the Shop" follows the Shop's clock: measure the same
        // page whatever the date (issue #1200).
        await pinShopClock(page);
        await shopServer(page, {
          owned: ["voltkit-midnight", "galaxy-aura", "candy-frame"],
          raids: {
            cosmetics: ["conqueror"],
            bosses: { grumblecrag: { clears: 16 } },
          },
        });
        await skipTour(page);
        await page.addInitScript((id) => {
          localStorage.setItem("ea-locale", id);
        }, lang);
        const errors = await openLobby(page);
        if (size.island) await setInsets(page, ISLAND);
        const m = MESSAGES[lang];
        const at = (state: string) =>
          `fighters-${lang}-${state}-${label(size)}`;

        // The roster: its grid, then Cindrake's page on each tab.
        await page.click('.lobby-rail [data-lobby-action="fighters"]');
        const room = page.locator(
          ".ui-panel-host:not([data-ui-parked]) .roster-room",
        );
        await expect(room).toHaveAttribute("data-roster-mode", "grid");
        await expect(room.locator(".ui-title")).toHaveText(m["fighters.title"]);
        await check(page, size, info, at("roster"));
        await page.click('[data-roster-card="cindrake"]');
        await page.click("[data-roster-details]");
        await expect(room).toHaveAttribute("data-roster-mode", "detail");
        await check(page, size, info, at("fighter-skills"));
        if (size.every) {
          for (const tab of ["overview", "skins"]) {
            await page.click(`[data-ui-rtab="${tab}"]`);
            await check(page, size, info, at(`fighter-${tab}`));
          }
          await page.click('[data-ui-rtab="skills"]');
        }
        // A skill, large (skills-window.ts).
        await page.click('[data-roster-skill="0"]');
        await expect(
          page.locator("[data-item-preview] .item-preview"),
        ).toBeVisible();
        await check(page, size, info, at("skill-window"));
        await page.click("[data-item-preview] [data-ip-close]");
        await expect(page.locator("[data-item-preview]")).toHaveCount(0);
        await room.locator(".ui-close").click();

        // The Shop: Today with the deal on, then each section.
        await page.click('.lobby-rail [data-lobby-action="shop"]');
        const fit = page.locator(".fit-room");
        await expect(fit).toBeVisible();
        // The Shop only sells: no Outfit | My Pets switch on it.
        await expect(fit.locator(".fit-modes")).toHaveCount(0);
        await expectNewInShop(page);
        await page.click(".fit-deal");
        await expect(page.locator("[data-fit-buy]")).toBeVisible();
        await check(page, size, info, at("shop-today"));
        for (const section of size.every
          ? ["skins", "mythic", "collections"]
          : ["skins"]) {
          await page.click(`[data-ui-section="${section}"]`);
          await check(page, size, info, at(`shop-${section}`));
        }
        if (size.every) {
          // Two things in the cart: the list, one chosen, and its bill.
          await page.click('[data-ui-section="collections"]');
          const toggles = page.locator(".fit-body .fit-grid .fit-cart-toggle");
          await toggles.nth(0).click();
          await toggles.nth(1).click();
          await page.click("[data-fit-cart]");
          await expect(page.locator(".fit-cart")).toBeVisible();
          await page.locator("[data-fit-cart-pick]").first().click();
          await check(page, size, info, at("shop-cart"));
          await page.locator("[data-fit-uncart]").first().click();
          await check(page, size, info, at("shop-cart-undo"));
          await page.click("[data-fit-cart-clear]");
          await expect(page.locator(".ui-modal")).toBeVisible();
          await check(page, size, info, at("shop-cart-clear"));
          await page.click("[data-ui-confirm-ok]");
          await check(page, size, info, at("shop-cart-empty"));
          // The purchase confirmation.
          await page.click('[data-ui-section="today"]');
          await page.click(".fit-deal");
          await page.click("[data-fit-buy]");
          await expect(page.locator(".ui-modal")).toBeVisible();
          await check(page, size, info, at("shop-confirm"));
          await page.locator(".ui-modal [data-ui-cancel]").click();
          await expect(page.locator(".ui-modal")).toHaveCount(0);
        }

        // The Wardrobe: your skins, then the frame slot.
        await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
        await expect(fit).toHaveAttribute("data-fit-mode", "wardrobe");
        await page.click('[data-fit-fighter="voltkit"]');
        await page.click('[data-fit-slot="champion"]');
        // A Mythical first: its awakening stages stand in the stage's
        // right-hand rail, beside Hold to compare.
        await page.click('[data-ui-item="voltkit-stormcrown"]');
        await expect(page.locator(".fit-stage .fit-awaken")).toBeVisible();
        await check(page, size, info, at("wardrobe-mythic"));
        await page.click('[data-ui-item="voltkit-midnight"]');
        await check(page, size, info, at("wardrobe"));
        if (size.every) {
          await page.click('[data-fit-slot="aura"]');
          await check(page, size, info, at("wardrobe-aura"));
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
