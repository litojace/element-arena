import { expect, test, type Page } from "@playwright/test";
import { sellCoins } from "./coin-fakes";
import { openLobby, openPlaza, settle, skipTour, snap } from "./helpers";
import { shopServer } from "./shop-server";
import { ISLAND, setInsets } from "./ui-measure";

// The balance's "+" in the top bar (iap/balance-button.ts; owner, 1 Jan 2027):
// one button, the coin, the count and the plus, to the coin page and back.
/** Golden Hour is on: its tag hangs beside the balance. */
const GOLDEN = "2026-12-04T20:00:00-08:00";
const SIZES = [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
  { name: "852x393-island", width: 852, height: 393, island: true },
  { name: "1024x768", width: 1024, height: 768 },
  { name: "1440x900", width: 1440, height: 900 },
];
type Size = (typeof SIZES)[number];
const balance = (page: Page) => page.locator("#account-coins");
const coinPage = (page: Page) => page.locator(".coin-page");
const sectionOpen = (page: Page, id: string) =>
  page.locator(`.fit-room [data-ui-section="${id}"][aria-selected="true"]`);

async function open(
  page: Page,
  o: { size?: Size; coins?: number; lang?: string; sold?: boolean } = {},
) {
  const size = o.size ?? SIZES[1];
  await page.clock.setFixedTime(new Date(GOLDEN));
  await page.setViewportSize(size);
  await skipTour(page);
  await page.addInitScript(
    (lang) => localStorage.setItem("ea-locale", lang),
    o.lang ?? "en",
  );
  if (o.sold !== false) await sellCoins(page);
  await shopServer(page, { balance: o.coins ?? 2400 });
  const errors = await openLobby(page);
  if (size.island) await setInsets(page, ISLAND);
  await settle(page);
  return errors;
}

/** What is wrong with the top bar's row, in words. */
const barProblems = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [];
    const box = (s: string) =>
      document.querySelector(s)!.getBoundingClientRect();
    const row = [
      "#account-profile",
      "#hub-scenes",
      "#lobby-golden",
      "#account-coins .button-icon svg",
      "#account-coins b",
      "#account-coins .balance-plus",
      "#home-settings",
    ];
    row.slice(1).forEach((s, i) => {
      const gap = box(s).left - box(row[i]).right;
      if (gap < 2) out.push(`${s} is ${gap} px from ${row[i]}`);
    });
    // Every tab of the switch holds its word.
    for (const tab of document.querySelectorAll("[data-hub-scene]"))
      if (tab.scrollWidth > tab.clientWidth + 1)
        out.push(`${tab.textContent} is wider than its tab`);
    // The whole of it is one button, a finger tall, from coin to plus.
    const button = document.querySelector("#account-coins")!;
    const from = box(row[3]);
    const to = box(row[5]);
    const middle = (to.top + to.bottom) / 2;
    for (let x = from.left + 1; x < to.right; x += 4)
      for (const y of [middle - 21, middle, middle + 21]) {
        const hit = document.elementFromPoint(x, y);
        if (!hit || !button.contains(hit))
          out.push(`no press at ${Math.round(x)}, ${Math.round(y)}`);
      }
    return out;
  });

for (const size of SIZES)
  test(`the plus stands clear in the top bar (${size.name})`, async ({
    page,
  }, info) => {
    const errors = await open(page, { size, coins: 99_999 });
    await expect(balance(page)).toHaveAccessibleName(
      "Get coins. You have 99,999",
    );
    expect(await barProblems(page)).toEqual([]);
    await snap(page, info, `coin-plus-lobby-${size.name}`);
    expect(errors).toEqual([]);
  });

for (const lang of ["vi", "es", "zh-Hans", "ja", "ko"])
  for (const coins of [123_456, 1_234_567])
    test(`the plus in ${lang} with ${coins} coins at 667`, async ({
      page,
    }, info) => {
      await open(page, { size: SIZES[0], lang, coins });
      expect(await barProblems(page)).toEqual([]);
      await snap(page, info, `coin-plus-${lang}-${coins}`);
    });

test("from the Lobby: the coin page, and its × back to the Lobby", async ({
  page,
}) => {
  await open(page);
  await balance(page).click();
  await expect(coinPage(page)).toBeVisible();
  await expect(page.locator(".fit-room [role=tab]")).toHaveCount(0);
  await expect(page.locator(".fit-room")).toHaveAttribute(
    "aria-label",
    "Get coins",
  );
  await settle(page);
  await page.locator(".fit-head .ui-close").click();
  await expect(page.locator(".fit-room")).toBeHidden();
});

for (const way of ["×", "Escape", "the balance again"])
  test(`from a Shop tab: back to it with ${way}`, async ({ page }) => {
    await open(page);
    await page.click('.lobby-rail [data-lobby-action="shop"]');
    await page.click('.fit-room [data-ui-section="collections"]');
    await settle(page);
    const body = page.locator(".fit-body");
    await body.evaluate((e) => e.scrollTo(0, 180));
    const top = await body.evaluate((e) => e.scrollTop);
    expect(top).toBeGreaterThan(0);
    await balance(page).click();
    await expect(coinPage(page)).toBeVisible();
    if (way === "×") await page.locator(".fit-head .ui-close").click();
    else if (way === "Escape") await page.keyboard.press("Escape");
    else await balance(page).click();
    await expect(sectionOpen(page, "collections")).toBeVisible();
    // The press ends there: it doesn't close the Shop as well.
    await settle(page);
    await expect(page.locator(".fit-room")).toBeVisible();
    expect(await body.evaluate((e) => e.scrollTop)).toBe(top);
  });

test("the rail's Shop leads from the coin page to the Shop", async ({
  page,
}) => {
  await open(page);
  await balance(page).click();
  await expect(coinPage(page)).toBeVisible();
  const shop = page.locator('.lobby-rail [data-lobby-action="shop"]');
  await expect(shop).not.toHaveAttribute("aria-current", /.+/);
  await shop.click();
  await expect(sectionOpen(page, "today")).toBeVisible();
  await expect(shop).toHaveAttribute("aria-current", "page");
});

test("no packs here: the balance as it was, opening the Shop", async ({
  page,
}) => {
  await open(page, { sold: false });
  await expect(page.locator(".balance-plus")).toHaveCount(0);
  await expect(balance(page)).toHaveAccessibleName("Shop: 2,400 coins");
  await balance(page).click();
  await expect(sectionOpen(page, "today")).toBeVisible();
  await balance(page).click();
  await expect(page.locator(".fit-room")).toBeHidden();
});

// Over the Plaza the balance was the one way to the Shop (owner, 17 Dec): the
// Shop | Wardrobe column beside the coin page keeps both a tap away.
for (const size of SIZES.slice(0, 4))
  test(`over the Plaza: the coin page beside Shop | Wardrobe (${size.name})`, async ({
    page,
  }, info) => {
    await page.setViewportSize(size);
    await sellCoins(page);
    await shopServer(page, { balance: 99_999 });
    await openPlaza(page);
    if (size.island) await setInsets(page, ISLAND);
    await expect(page.locator(".balance-plus")).toBeVisible();
    await snap(page, info, `coin-plus-plaza-${size.name}`);
    const room = page.locator(".plaza-layer .fit-room");
    for (const place of ["shop", "wardrobe"]) {
      await balance(page).click();
      await expect(coinPage(page)).toBeVisible();
      await expect(room.locator(".fit-places [aria-current]")).toHaveCount(0);
      await settle(page);
      await snap(page, info, `coin-plus-plaza-page-${size.name}`);
      await room.locator(`[data-fit-place="${place}"]`).click();
      await expect(room.locator(`[data-fit-place="${place}"]`)).toHaveAttribute(
        "aria-current",
        "page",
      );
      await expect(coinPage(page)).toHaveCount(0);
      await expect(room).toBeVisible();
    }
  });
