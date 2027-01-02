import { expect, test, type Page } from "@playwright/test";
import { sellCoins } from "./coin-fakes";
import { openLobby, openPlaza, settle, skipTour, snap } from "./helpers";
import { shopServer } from "./shop-server";
import { ISLAND, setInsets } from "./ui-measure";

// The round "+" beside the balance in the top bar (iap/balance-button.ts;
// owner, 1 Jan 2027): two buttons, the balance to the Shop, the "+" to the coin
// packs, in a window over wherever the player is (iap/coin-panel.ts).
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
const plus = (page: Page) => page.locator("#account-coins-add");
const panel = (page: Page) => page.locator(".coin-panel");
const close = (page: Page) => panel(page).locator("[data-modal-close]");
async function openPanel(page: Page) {
  await plus(page).click();
  await expect(panel(page)).toBeVisible();
  await settle(page);
}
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
      "#account-coins .button-icon",
      "#account-coins b",
      "#account-coins-add .balance-plus",
      "#home-settings",
    ];
    row.slice(1).forEach((s, i) => {
      const gap = box(s).left - box(row[i]).right;
      if (gap < 2) out.push(`${s} is ${gap} px from ${row[i]}`);
    });
    // Every tab of the switch holds its word.
    for (const tab of document.querySelectorAll(
      "#hub-scenes button[data-hub-scene]",
    ))
      if (tab.scrollWidth > tab.clientWidth + 1)
        out.push(`${tab.textContent} is wider than its tab`);
      else {
        // ... and ends inside it (both lean alike, so their boxes compare).
        const word = document.createRange();
        word.selectNodeContents(tab);
        const spare =
          tab.getBoundingClientRect().width -
          word.getBoundingClientRect().width;
        if (spare < 3) out.push(`${tab.textContent} fills its tab: ${spare}`);
      }
    // Two press areas a finger wide and tall, side by side: each point of
    // either is its own button's, and none of it the gear's.
    for (const id of ["#account-coins-add", "#account-coins"]) {
      const button = document.querySelector(id)!;
      const seen = box(id === "#account-coins" ? "#account-coins > *" : id);
      const middle = (seen.top + seen.bottom) / 2;
      // A phone's balance takes presses past its drawing (ui/phone-fit.css).
      const reach = innerHeight <= 500 ? 21 : seen.height / 2 - 1;
      if (seen.width < 44) out.push(`${id} is ${seen.width} px wide`);
      for (let x = seen.left + 1; x < seen.right; x += 4)
        for (const y of [middle - reach, middle, middle + reach]) {
          const hit = document.elementFromPoint(x, y);
          if (!hit || !button.contains(hit))
            out.push(
              `${id}: ${Math.round(x)}, ${Math.round(y)} presses ${hit?.id || hit?.className}`,
            );
        }
    }
    // The gear's press area (44 px round its middle) keeps 8 px to the plus's.
    const gear = box("#home-settings");
    const from = (gear.left + gear.right - Math.max(44, gear.width)) / 2;
    const clear = from - box("#account-coins-add").right;
    if (clear < 7.5) out.push(`the plus is ${clear} px from the gear's press`);
    return out;
  });

for (const size of SIZES)
  test(`the plus stands clear in the top bar (${size.name})`, async ({
    page,
  }, info) => {
    const errors = await open(page, { size, coins: 99_999 });
    await expect(balance(page)).toHaveAccessibleName("Shop: 99,999 coins");
    await expect(plus(page)).toHaveAccessibleName("Get coins");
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

/** The window in the middle of what is safe, with the scene in sight round it. */
const windowMargins = (page: Page) =>
  panel(page).evaluate((e) => {
    const r = e.getBoundingClientRect();
    return {
      left: r.left,
      right: innerWidth - r.right,
      top: r.top,
      bottom: innerHeight - r.bottom,
      width: r.width,
    };
  });

for (const size of SIZES)
  test(`the packs in a window over the Lobby (${size.name})`, async ({
    page,
  }, info) => {
    await open(page, { size });
    await openPanel(page);
    const m = await windowMargins(page);
    expect(Math.min(m.left, m.right)).toBeGreaterThanOrEqual(32);
    expect(Math.min(m.top, m.bottom)).toBeGreaterThanOrEqual(10);
    expect(Math.abs(m.left - m.right)).toBeLessThanOrEqual(1);
    expect(m.width).toBeLessThanOrEqual(880);
    await snap(page, info, `coin-plus-window-${size.name}`);
  });

for (const way of ["×", "a tap outside", "Escape"])
  test(`over a Shop tab: closed with ${way}, it is as it was`, async ({
    page,
  }) => {
    await open(page);
    await balance(page).click();
    await page.click('.fit-room [data-ui-section="collections"]');
    await settle(page);
    const body = page.locator(".fit-body");
    await body.evaluate((e) => {
      e.scrollTo(0, 180);
      (e.firstElementChild as HTMLElement).dataset.sameOne = "";
    });
    const top = await body.evaluate((e) => e.scrollTop);
    expect(top).toBeGreaterThan(0);
    await openPanel(page);
    if (way === "×") await close(page).click();
    else if (way === "Escape") await page.keyboard.press("Escape");
    else await page.mouse.click(8, 380);
    await expect(panel(page)).toHaveCount(0);
    // The press ends there: the Shop stays, not drawn again nor scrolled.
    await expect(page.locator(".fit-room")).toBeVisible();
    await expect(sectionOpen(page, "collections")).toBeVisible();
    await expect(body.locator("[data-same-one]")).toHaveCount(1);
    expect(await body.evaluate((e) => e.scrollTop)).toBe(top);
    await expect(plus(page)).toBeFocused();
  });

test("the keyboard stays in the window", async ({ page }) => {
  await open(page);
  await openPanel(page);
  for (let i = 0; i < 9; i++) {
    await page.keyboard.press("Tab");
    expect(
      await page.evaluate(
        () => !!document.activeElement?.closest(".coin-panel"),
      ),
    ).toBe(true);
  }
});

test("over Missions: it lies on top and leaves them", async ({ page }) => {
  await open(page);
  await page.click('.lobby-rail [data-lobby-action="missions"]');
  const missions = page.locator('.lobby-rail [data-lobby-action="missions"]');
  await expect(missions).toHaveAttribute("aria-current", /.+/);
  await openPanel(page);
  await close(page).click();
  await expect(panel(page)).toHaveCount(0);
  await expect(missions).toHaveAttribute("aria-current", /.+/);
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

for (const size of SIZES.slice(0, 4))
  test(`over the Plaza: the balance to the Shop, the plus to the packs (${size.name})`, async ({
    page,
  }, info) => {
    await page.setViewportSize(size);
    await sellCoins(page);
    await shopServer(page, { balance: 99_999 });
    await openPlaza(page);
    if (size.island) await setInsets(page, ISLAND);
    await expect(plus(page)).toBeVisible();
    await snap(page, info, `coin-plus-plaza-${size.name}`);
    await openPanel(page);
    await snap(page, info, `coin-plus-plaza-window-${size.name}`);
    // The Plaza goes on behind it: its picture changes.
    const canvas = page.locator(".plaza-layer #pz-cv");
    const picture = () =>
      canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL().length);
    const first = await picture();
    await expect.poll(picture).not.toBe(first);
    await close(page).click();
    await expect(panel(page)).toHaveCount(0);
    await expect(canvas).toBeVisible();
    const room = page.locator(".plaza-layer .fit-room");
    await balance(page).click();
    await expect(room).toBeVisible();
    await expect(room.locator('[data-fit-place="shop"]')).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
