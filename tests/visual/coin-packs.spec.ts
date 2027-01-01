import { expect, test, type Browser, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { COIN_PACKS } from "../../packages/shared/src/coin-packs";
import { sellCoins, US_PRICES, type CoinSale } from "./coin-fakes";
import { fakeStore, founderServer } from "./founder-fakes";
import { guestAccount, openSaveCard } from "./guest-saves";
import { openLobby, settle, snap } from "./helpers";
import { expectLicense, publishTerms } from "./license-line";
import { expectMarksWhole } from "./marks-cut";
import { shopServer, type ShopServer } from "./shop-server";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// The Shop's Coins tab (docs/coin-packs.md, "The screen"):
// the store's own prices, the way to them when coins are short, and what a
// purchase, a guest or a store without prices shows. The store and the
// server are stand-ins (coin-fakes.ts).
const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 844, height: 390, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1024, height: 768, phone: false, island: false },
  { width: 1440, height: 900, phone: false, island: false },
  // Android's usual shapes: the shortest, and one wide for its height.
  { width: 800, height: 360, phone: true, island: false },
  { width: 915, height: 412, phone: true, island: false },
];
type Size = (typeof SIZES)[number];
const PHONE = SIZES[1];
const label = (s: Size) => `${s.width}x${s.height}${s.island ? "-island" : ""}`;

interface Opened {
  size?: Size;
  lang?: Locale;
  sale?: CoinSale | null;
  shop?: ShopServer;
}
/** The Shop open on Today; `sale: null`: a store with the Founder pack alone. */
async function openShop(browser: Browser, o: Opened = {}) {
  const size = o.size ?? PHONE;
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: size.phone,
    hasTouch: size.phone,
  });
  const page = await context.newPage();
  await page.addInitScript(
    (id) => localStorage.setItem("ea-locale", id),
    o.lang ?? "en",
  );
  await publishTerms(page);
  if (o.sale === null) await fakeStore(page);
  else await sellCoins(page, o.sale);
  if (o.sale?.guest) await guestAccount(page);
  await founderServer(page);
  await shopServer(page, o.shop ?? {});
  const errors = await openLobby(page);
  if (size.island) await setInsets(page, ISLAND);
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  await expect(page.locator(".founder-card")).toBeVisible();
  return { page, errors, done: () => context.close() };
}
const packsTab = (page: Page) =>
  page.locator('.fit-room [data-ui-section="coins"]');
const packs = (page: Page) => page.locator(".coin-tab");
const line = (page: Page) => page.locator(".coin-tab-line");
async function openCoins(browser: Browser, o: Opened = {}) {
  const opened = await openShop(browser, o);
  await packsTab(opened.page).click();
  await expect(packs(opened.page)).toBeVisible();
  await settle(opened.page);
  return opened;
}
const buy = (page: Page, n: number) =>
  page.locator(`[data-coins-buy="${COIN_PACKS[n].productId}"]`);

/** Words cut or spilling out of a tile, and gold tight round a price. */
const tileProblems = (page: Page) =>
  packs(page).evaluate((s) => {
    const out: string[] = [];
    for (const tile of s.querySelectorAll<HTMLElement>(".coin-pack")) {
      const id = tile.dataset.coinPack;
      const box = tile.getBoundingClientRect();
      for (const e of tile.querySelectorAll(
        "svg, .coin-pack-amount, .coin-pack-bonus, button",
      )) {
        const r = e.getBoundingClientRect();
        if (r.left < box.left - 0.5 || r.right > box.right + 0.5)
          out.push(`${id}: ${e.className} past its tile`);
      }
      const b = tile.querySelector("button")!;
      const words = b.querySelector("span")!.getBoundingClientRect();
      const r = b.getBoundingClientRect();
      const em = parseFloat(getComputedStyle(b).fontSize);
      if (words.left - r.left < 1.05 * em || r.right - words.right < 1.05 * em)
        out.push(`${id}: gold too tight round its price`);
      if (r.height < 43.5) out.push(`${id}: button ${r.height} px tall`);
    }
    return out;
  });

for (const lang of ["en", "es", "vi", "zh-Hans", "ja", "ko"] as Locale[])
  // Every size in English and in the two languages with the longest words; the
  // two tightest rows of tabs and the shortest phone in the others.
  for (const size of ["en", "es", "vi"].includes(lang)
    ? SIZES
    : [SIZES[0], SIZES[3], SIZES[5]])
    test(`the packs in ${lang} at ${label(size)}`, async ({
      browser,
    }, info) => {
      const { page, errors, done } = await openShop(browser, { size, lang });
      // Sold on their own tab, the last; Today keeps the Founder pack alone.
      await expect(page.locator(".coin-pack")).toHaveCount(0);
      const tabs = page.locator(".fit-head [role=tab]");
      await expect(tabs).toHaveCount(6);
      await expect(tabs.last()).toHaveAttribute("data-ui-section", "coins");
      await packsTab(page).click();
      await expect(page.locator(".coin-pack")).toHaveCount(COIN_PACKS.length);
      await expect(page.locator(".founder-card")).toHaveCount(0);
      await settle(page);
      // Every tab whole, a finger tall, with nothing left to scroll to.
      expect(
        await tabs.evaluateAll((all) => {
          const row = all[0].parentElement!;
          const edge = row.getBoundingClientRect();
          return [
            ...(row.scrollWidth > row.clientWidth + 1
              ? ["the row scrolls"]
              : []),
            ...all.flatMap((e) => {
              const r = e.getBoundingClientRect();
              return r.left < edge.left - 1 || r.right > edge.right + 1
                ? [`${e.textContent} cut`]
                : [];
            }),
          ];
        }),
      ).toEqual([]);
      // Open, the tab says its word, and the tabs keep clear of the corner.
      expect(
        await page.evaluate(() => {
          const box = (q: string) =>
            document.querySelector(q)!.getBoundingClientRect();
          const lead = ".fit-head .ui-tab-lead";
          return {
            word: box(`${lead} > span`).top < box(lead).bottom - 4,
            clear:
              box(".coin-tab-corner > *").right <=
              box(".fit-head [role=tab]").left,
          };
        }),
      ).toEqual({ word: true, clear: true });
      // All five at once: nothing to scroll.
      expect(
        await page
          .locator(".fit-body")
          .evaluate((e) => e.scrollHeight - e.clientHeight),
      ).toBeLessThanOrEqual(0);
      for (const [n, pack] of COIN_PACKS.entries()) {
        const tile = page.locator(`[data-coin-pack="${pack.productId}"]`);
        await expect(tile).toBeInViewport({ ratio: 1 });
        await expect(tile.locator(".coin-pack-amount")).toHaveText(
          pack.base.toLocaleString("en-US"),
        );
        const bonus = tile.locator(".coin-pack-bonus");
        if (pack.bonus)
          await expect(bonus).toHaveText(
            `+${pack.bonus.toLocaleString("en-US")}`,
          );
        else await expect(bonus).toHaveCount(0);
        // Heard on the button: what arrives, the two together.
        await expect(buy(page, n)).toHaveAttribute(
          "aria-label",
          new RegExp(pack.coins.toLocaleString("en-US")),
        );
        await expect(buy(page, n)).toHaveText(US_PRICES[n]);
      }
      await expectLicense(page.locator(".coin-tab"), lang);
      expect(
        await layoutProblems(page, {
          inset: size.island ? ISLAND : undefined,
          phone: size.phone,
        }),
      ).toEqual([]);
      await expectMarksWhole(page, `coin-packs-${lang}-${label(size)}`);
      await snap(page, info, `coin-packs-${lang}-${label(size)}`);
      expect(await tileProblems(page)).toEqual([]);
      expect(errors).toEqual([]);
      await done();
    });

test("a long price in another currency fits, and a pack without one is left out", async ({
  browser,
}, info) => {
  const prices = [
    "₫ 49.000",
    null,
    "Rp 179.000,00",
    "Rp 329.000,00",
    "1.299.000 ₫",
  ];
  const { page, done } = await openCoins(browser, {
    size: SIZES[0],
    sale: { prices },
  });
  await expect(page.locator(".coin-pack")).toHaveCount(4);
  await expect(buy(page, 1)).toHaveCount(0);
  expect(await tileProblems(page)).toEqual([]);
  // As the store writes it: "Rp", never "RP".
  await expect(buy(page, 2)).toHaveCSS("text-transform", "none");
  await settle(page);
  await snap(page, info, "coin-packs-long-prices-667x375");
  await done();
});

test("buying one: the coins land, the balance follows, and it can be bought again", async ({
  browser,
}, info) => {
  const before = 2340;
  const { coins } = COIN_PACKS[1];
  const said = (n: number) => n.toLocaleString("en-US");
  const { page, errors, done } = await openCoins(browser, {
    shop: { balance: before },
  });
  await buy(page, 1).click();
  await expect(page.locator("body")).toContainText(
    `${said(coins)} coins just landed`,
  );
  await expect(page.locator("body")).toContainText(said(before + coins));
  await snap(page, info, "coin-packs-landed-844x390");
  await expect(buy(page, 1)).toBeEnabled();
  await buy(page, 1).click();
  await expect(page.locator("body")).toContainText(said(before + 2 * coins));
  expect(
    await page.evaluate(() =>
      (window as any).__storeCalls.map(([what]: string[]) => what),
    ),
  ).toEqual(["buy", "finish", "buy", "finish"]);
  expect(errors).toEqual([]);
  await done();
});

test("a purchase the server can't take yet is kept, and says it is safe", async ({
  browser,
}, info) => {
  const { page, done } = await openCoins(browser, {
    sale: { reply: { status: 503, body: { error: "Away" } } },
  });
  await buy(page, 4).click();
  const note = line(page);
  await expect(note).toContainText("safe");
  await expect(note).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => (window as any).__storeCalls)).toHaveLength(
    1,
  );
  await settle(page);
  await snap(page, info, "coin-packs-kept-844x390");
  await done();
});

for (const [lang, size] of [
  ["vi", SIZES[0]],
  ["es", SIZES[0]],
  ["en", SIZES[4]],
] as const)
  test(`a guest saves the account first, and comes back (${lang} at ${label(size)})`, async ({
    browser,
  }, info) => {
    const { page, errors, done } = await openCoins(browser, {
      size,
      lang,
      sale: { guest: true },
    });
    for (const n of COIN_PACKS.keys())
      await expect(buy(page, n)).toBeDisabled();
    const save = packs(page).locator("[data-save-account]");
    expect(
      await page
        .locator(".fit-body")
        .evaluate((e) => e.scrollHeight - e.clientHeight),
    ).toBeLessThanOrEqual(0);
    expect(await layoutProblems(page, { phone: size.phone })).toEqual([]);
    expect(await tileProblems(page)).toEqual([]);
    await snap(page, info, `coin-packs-guest-${lang}-${label(size)}`);
    // The card's gold button keeps gold on both sides of its word.
    const card = await openSaveCard(page, save);
    expect(
      await card.locator("[data-profile-save] button").evaluate((b) => {
        const box = b.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(b.querySelector("span")!);
        const icon = b.querySelector("svg")!.getBoundingClientRect();
        return Math.min(
          icon.left - box.left,
          box.right - range.getBoundingClientRect().right,
        );
      }),
    ).toBeGreaterThanOrEqual(10);
    await snap(page, info, `coin-packs-save-${lang}-${label(size)}`);
    await card.locator(".ui-close").click();
    await expect(packs(page)).toBeVisible();
    await settle(page);
    // Gone on to another screen instead: the Shop (kept hidden once closed)
    // isn't woken, not even under that screen.
    await openSaveCard(page, save);
    await page.waitForSelector(".ui-panel-host[data-ui-parked]", {
      state: "attached",
    });
    await page.evaluate(() => {
      const shop = document.querySelector(".ui-panel-host[data-ui-parked]")!;
      new MutationObserver(() => ((window as any).__shopWoken = true)).observe(
        shop,
        { attributeFilter: ["data-ui-parked"] },
      );
    });
    const missions = page.locator('.lobby-rail [data-lobby-action="missions"]');
    await missions.click();
    await expect(card).toHaveCount(0);
    await settle(page);
    await expect(missions).toHaveAttribute("aria-current", /.+/);
    await expect(packs(page)).toBeHidden();
    expect(await page.evaluate(() => (window as any).__shopWoken)).toBe(
      undefined,
    );
    expect(errors).toEqual([]);
    await done();
  });

// The biggest pack and some savings make six figures.
for (const lang of ["en", "es", "vi"] as const)
  test(`a six-figure wallet fits beside the packs (${lang} at ${label(SIZES[0])})`, async ({
    browser,
  }, info) => {
    const balance = COIN_PACKS[4].coins + 43_456;
    const { page, done } = await openCoins(browser, {
      size: SIZES[0],
      lang,
      shop: { balance },
    });
    const wallet = page.locator(".coin-chip:visible b").first();
    await expect(wallet).toHaveText("123K");
    expect(
      await wallet.evaluate((e) => e.scrollWidth - e.clientWidth),
    ).toBeLessThanOrEqual(0);
    expect(await layoutProblems(page, { phone: true })).toEqual([]);
    await snap(page, info, `coins-six-figures-${lang}`);
    await done();
  });

for (const [lang, size] of [
  ["en", PHONE],
  ["es", SIZES[0]],
  ["vi", SIZES[0]],
] as const)
  test(`too few coins offers the packs beside earning them (${lang} at ${label(size)})`, async ({
    browser,
  }, info) => {
    const { page, done } = await openShop(browser, {
      size,
      lang,
      shop: { balance: 100 },
    });
    await page.locator('.fit-room [data-ui-section="skins"]').click();
    await page
      .locator(".fit-room .ui-panel-body [data-ui-item]:visible")
      .last()
      .click();
    const offer = page.locator(".ui-panel-foot [data-fit-coin-packs]");
    await expect(offer).toBeVisible();
    await expect(
      page.locator(".ui-panel-foot [data-fit-missions]"),
    ).toBeVisible();
    await settle(page);
    expect(await layoutProblems(page, { phone: true })).toEqual([]);
    // The item's name is whole, or not there: never squeezed by the picture.
    expect(
      await page
        .locator(".ui-panel-foot .fit-foot-text .ui-h")
        .evaluate((e) => e.scrollHeight - e.clientHeight),
    ).toBeLessThanOrEqual(1);
    await snap(page, info, `coin-packs-short-${lang}-${label(size)}`);
    // To the packs, and back to the very item, its list where it was.
    const at = () =>
      page.evaluate(() => ({
        item: document.querySelector(".ui-panel-foot .fit-foot-text .ui-h")
          ?.textContent,
        top: document.querySelector(".fit-body")!.scrollTop,
      }));
    const before = await at();
    expect(before.top).toBeGreaterThan(0);
    await offer.click();
    await expect(packs(page)).toBeInViewport();
    await settle(page);
    expect(await layoutProblems(page, { phone: true })).toEqual([]);
    await snap(page, info, `coin-packs-from-item-${lang}-${label(size)}`);
    await page.locator("[data-fit-coins-back]").click();
    await expect(offer).toBeVisible();
    expect(await at()).toEqual(before);
    await done();
  });

test("no packs, no tab: a store without prices for them, and coins stay for earning", async ({
  browser,
}) => {
  const { page, done } = await openShop(browser, {
    sale: null,
    shop: { balance: 100 },
  });
  await expect(packsTab(page)).toHaveCount(0);
  await page.locator('.fit-room [data-ui-section="skins"]').click();
  await page
    .locator(".fit-room .ui-panel-body [data-ui-item]:visible")
    .last()
    .click();
  await expect(
    page.locator(".ui-panel-foot [data-fit-missions]"),
  ).toBeVisible();
  await expect(page.locator("[data-fit-coin-packs]")).toHaveCount(0);
  await done();
});
