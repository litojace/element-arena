import { LOCALES } from "../../apps/client/src/i18n/all";
import { expect, test, type Page } from "@playwright/test";
import { box, openLobby, settle, skipTour, snap, wearBought } from "./helpers";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";
import { shopServer, type ShopServer } from "./shop-server";
import { sellCoins } from "./coin-fakes";

// The Shop's cart (owner, 1 Jan 2027; docs/shop-cart.md): trying on never
// fills it, a card's own button does, and it is a list to look at, to take
// from, and to buy from one by one or all at once. Its rules without a page:
// tests/unit/shop-cart.test.ts.
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "1180x820", width: 1180, height: 820, phone: true },
  { name: "1440x900", width: 1440, height: 900, phone: false },
];
type Size = (typeof SIZES)[number];
const calls = (page: Page) =>
  page.evaluate(() => (window as any).__shop.calls as unknown[][]);
const count = (page: Page) => page.locator(".fit-cart-count");
const cardToggle = (page: Page, id: string) =>
  page.locator(`.fit-body [data-fit-cart-toggle="${id}"]`).first();

async function openShop(page: Page, o: ShopServer, cart?: string[]) {
  await skipTour(page);
  if (cart)
    // What the player put in another day, whoever they are.
    await page.addInitScript((ids) => {
      const get = Storage.prototype.getItem;
      Storage.prototype.getItem = function (key) {
        const kept = get.call(this, key);
        return key.startsWith("ea-shop-cart:") && kept === null
          ? JSON.stringify(ids)
          : kept;
      };
    }, cart);
  await shopServer(page, o);
  const errors = await openLobby(page);
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  await expect(page.locator(".fit-room")).toBeVisible();
  return errors;
}
async function laidOut(page: Page, size: Size, label: string) {
  await settle(page);
  expect(
    await layoutProblems(page, {
      inset: size.island ? ISLAND : undefined,
      phone: size.phone,
    }),
    label,
  ).toEqual([]);
}
/** What a finger can hit of a control, its ::after included. */
const fingerRoom = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el) => {
      const r = el.getBoundingClientRect();
      const after = getComputedStyle(el, "::after");
      const grown = (own: number, more: string) =>
        after.content === "none" ? own : Math.max(own, parseFloat(more) || 0);
      return Math.min(
        grown(r.width, after.width),
        grown(r.height, after.height),
      );
    });

test("trying on thirty skins leaves the cart empty", async ({ page }) => {
  const errors = await openShop(page, { balance: 9000 });
  await page.click('[data-ui-section="skins"]');
  let tried = 0;
  for (const fighter of ["voltkit", "cindrake"]) {
    await page.click(`[data-fit-fighter="${fighter}"]`);
    const tiles = page.locator(".fit-body .fit-grid .ui-tile[data-ui-item]");
    for (let i = 0; i < 15; i++, tried++) {
      await tiles.nth(i).click();
      await expect(tiles.nth(i)).toHaveAttribute("aria-pressed", "true");
    }
  }
  expect(tried).toBe(30);
  await expect(count(page)).toBeHidden();
  await page.click("[data-fit-cart]");
  await expect(page.locator(".fit-cart-row")).toHaveCount(0);
  await expect(page.locator(".fit-cart .ui-empty")).toBeVisible();
  expect(errors).toEqual([]);
});

for (const size of SIZES)
  test(`put in, look, take out, undo, buy all (${size.name})`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      const errors = await openShop(page, { balance: 20_000 });
      if (size.island) await setInsets(page, ISLAND);

      // A card's button puts the thing in and doesn't try it on.
      await page.click('[data-ui-section="collections"]');
      await page.click('[data-fit-collection="borealis"]');
      const stage = page.locator(".fit-stage .shop-live-stage");
      const worn = await stage.getAttribute("data-preview-look");
      await cardToggle(page, "borealis-frame").click();
      await expect(count(page)).toHaveText("1");
      await expect(cardToggle(page, "borealis-frame")).toHaveClass(/is-in/);
      expect(await stage.getAttribute("data-preview-look")).toBe(worn);
      await expect(page.locator(".fit-cart-said")).not.toBeEmpty();
      expect(
        await fingerRoom(page, ".fit-body .fit-cart-toggle"),
      ).toBeGreaterThanOrEqual(44);
      expect(await fingerRoom(page, "[data-fit-cart]")).toBeGreaterThanOrEqual(
        44,
      );
      // Never over its card's price or art.
      const clash = await page
        .locator(".fit-body .fit-grid .fit-cell")
        .evaluateAll(
          (cells) =>
            cells.filter((cell) => {
              const mark = cell
                .querySelector(".fit-cart-toggle svg")!
                .getBoundingClientRect();
              return [".ui-price span", ".ui-tile-art", ".ui-tile-name"].some(
                (s) => {
                  const r = cell.querySelector(s)!.getBoundingClientRect();
                  return (
                    r.right > mark.left &&
                    r.left < mark.right &&
                    r.bottom > mark.top &&
                    r.top < mark.bottom
                  );
                },
              );
            }).length,
        );
      expect(clash).toBe(0);
      // The bar's button for the thing picked, the same switch.
      await page
        .locator('.fit-body [data-ui-item="borealis-aura"]')
        .first()
        .click();
      await expect(count(page)).toHaveText("1");
      await page.click(".ui-panel-foot [data-fit-cart-toggle]");
      await expect(count(page)).toHaveText("2");
      await laidOut(page, size, "the Shop with two in the cart");
      await snap(page, info, `shop-cart-cards-${size.name}`);
      await page.click('[data-ui-section="today"]');
      await cardToggle(page, "cindrake-blue-flame").click();
      await expect(count(page)).toHaveText("3");
      await page.click('[data-ui-section="pets"]');
      const petToggle = page.locator(".pet-grid .fit-cart-toggle").first();
      await petToggle.click();
      const petSkin = (await petToggle.getAttribute("data-fit-cart-toggle"))!;
      await expect(count(page)).toHaveText("4");

      // The cart: newest first; a row puts its fighter on the stage.
      await page.click("[data-fit-cart]");
      const rows = page.locator(".fit-cart-row:not(.is-undo)");
      await expect(rows).toHaveCount(4);
      await expect(
        page.locator("[data-fit-cart-pick]").first(),
      ).toHaveAttribute("data-fit-cart-pick", petSkin);
      await page.click('[data-fit-cart-pick="cindrake-blue-flame"]');
      await expect(
        page.locator('[data-fit-cart-pick="cindrake-blue-flame"]'),
      ).toHaveAttribute("aria-pressed", "true");
      await expect
        .poll(() => stage.getAttribute("data-preview-item"))
        .toBe("cindrake-blue-flame");
      await expect(rows).toHaveCount(4);
      await laidOut(page, size, "the cart, a row chosen");
      const line = await rows.evaluateAll((els) =>
        els.map((el) => ({
          art: el.querySelector(".fit-cart-art")!.getBoundingClientRect().x,
          price: el.querySelector(".fit-cart-price")!.getBoundingClientRect()
            .right,
          off: el.querySelector(".fit-cart-remove")!.getBoundingClientRect()
            .width,
        })),
      );
      for (const p of line) {
        expect(Math.abs(p.art - line[0].art)).toBeLessThan(0.5);
        expect(Math.abs(p.price - line[0].price)).toBeLessThan(0.5);
        expect(p.off).toBeGreaterThanOrEqual(44);
      }
      // Buy and Buy all: one size, one of them gold.
      const one = await box(page, ".ui-panel-foot [data-fit-buy]");
      const all = await box(page, "[data-fit-buy-all]");
      expect(Math.abs(one.width - all.width)).toBeLessThan(6);
      await expect(page.locator(".ui-panel-foot .is-primary")).toHaveCount(1);
      await snap(page, info, `shop-cart-open-${size.name}`);
      // The pet whole in its square, a World Seed's tree included.
      const cut = await page
        .locator(".fit-cart-art > .pet-art")
        .first()
        .evaluate((svg) => {
          const art = svg.parentElement!.getBoundingClientRect();
          return [...svg.querySelectorAll("path, circle, ellipse")].filter(
            (el) => {
              // Clips aren't drawn; what they clip stays in the body.
              if (el.closest("clipPath, defs, [clip-path]")) return false;
              const r = el.getBoundingClientRect();
              return r.top < art.top || r.bottom > art.bottom;
            },
          ).length;
        });
      expect(cut, "pieces of the pet cut by its square").toBe(0);

      // Out and back, where it stood, the keyboard's place kept.
      const order = () =>
        page
          .locator("[data-fit-cart-pick]")
          .evaluateAll((els) =>
            els.map((e) => (e as HTMLElement).dataset.fitCartPick),
          );
      const before = await order();
      await page.click('[data-fit-uncart="borealis-aura"]');
      await expect(count(page)).toHaveText("3");
      await expect(page.locator("[data-fit-cart-undo]")).toBeFocused();
      await laidOut(page, size, "the cart with Undo");
      await snap(page, info, `shop-cart-undo-${size.name}`);
      await page.keyboard.press("Enter");
      await expect(count(page)).toHaveText("4");
      expect(await order()).toEqual(before);
      await expect(
        page.locator('[data-fit-cart-pick="borealis-aura"]'),
      ).toBeFocused();

      await page.click(`[data-fit-uncart="${petSkin}"]`);
      await page.click("[data-fit-buy-all]");
      await expect(page.locator(".ui-modal")).toBeVisible();
      await laidOut(page, size, "Buy all's confirmation");
      await page.click("[data-ui-confirm-ok]");
      await expect(rows).toHaveCount(0);
      const sent = await calls(page);
      expect(sent).toEqual([
        ["buy", "cindrake-blue-flame", 1360],
        ["buy", "borealis-aura", 2700],
        ["buy", "borealis-frame", 2200],
      ]);
      await wearBought(page);
      await expect(count(page)).toBeHidden();
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("one refused midway: the rest stays, and the screen says so", async ({
  page,
}) => {
  await page.setViewportSize({ width: 852, height: 393 });
  await openShop(page, { balance: 20_000 }, [
    "voltkit-snowcap",
    "borealis-aura",
    "borealis-frame",
  ]);
  await page.click("[data-fit-cart]");
  await page.click("[data-fit-buy-all]");
  // The second call fails: refused once the first has answered.
  await page.evaluate(() => {
    const shop = (window as any).__shop;
    const push = shop.calls.push.bind(shop.calls);
    shop.calls.push = (...call: unknown[]) => {
      const n = push(...call);
      if (n === 1) setTimeout(() => (shop.refuse = "Sold out"), 0);
      return n;
    };
  });
  await page.click("[data-ui-confirm-ok]");
  await expect(page.locator("[data-fit-cart-pick]")).toHaveCount(2);
  await expect(count(page)).toHaveText("2");
  await expect(page.locator("body")).toContainText("stays in your cart");
  await expect(page.locator(".bought")).toHaveCount(0);
});

test("with too few coins one line can still be bought; the cart is there after a reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await openShop(page, { balance: 2400 });
  await page.click('[data-ui-section="skins"]');
  await page.click('[data-fit-fighter="voltkit"]');
  await cardToggle(page, "voltkit-snowcap").click();
  await page.click('[data-ui-section="collections"]');
  await page.click('[data-fit-collection="borealis"]');
  await cardToggle(page, "borealis-aura").click();
  await page.reload();
  await openLobby(page);
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  await expect(count(page)).toHaveText("2");
  await page.click("[data-fit-cart]");
  await page.click('[data-fit-cart-pick="voltkit-snowcap"]');
  await expect(page.locator("[data-fit-buy-all]")).toBeDisabled();
  await expect(page.locator("[data-fit-buy-all]")).toContainText("2,000");
  await expect(page.locator(".ui-panel-foot [data-fit-buy]")).toBeEnabled();
  await expect(page.locator(".ui-panel-foot [data-fit-buy]")).toHaveClass(
    /is-primary/,
  );
});

// The cart takes 32 to 36 px of the head: every tab still shows whole beside
// it, in the longest languages too.
for (const lang of ["en", "vi", "es", "zh-Hans", "ja", "ko"])
  test(`every tab shows whole beside the cart (${lang})`, async ({ page }) => {
    await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
    await page.setViewportSize({ width: 667, height: 375 });
    await openShop(page, {});
    for (const [width, height] of [
      [667, 375],
      [852, 393],
      [1024, 768],
      [1180, 820],
    ]) {
      await page.setViewportSize({ width, height });
      await expect
        .poll(
          () =>
            page
              .locator(".fit-head .ui-tabs")
              .evaluate((el) => el.scrollWidth - el.clientWidth),
          { message: `${lang} ${width}x${height}` },
        )
        .toBeLessThanOrEqual(1);
    }
  });

// Too few coins where packs are sold: the cart offers the way to them by the
// rule every item has (iap/short-of-coins.ts), and is as it was after.
for (const size of SIZES.slice(0, 4))
  test(`short of coins, packs on sale: to the packs and back (${size.name})`, async ({
    browser,
  }, info) => {
    // A finger's device: with a mouse the iPad's stage buttons are smaller.
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    await sellCoins(page);
    await openShop(page, { balance: 2400 }, [
      "borealis-entrance",
      "borealis-aura",
      "borealis-frame",
      "voltkit-snowcap",
    ]);
    if (size.island) await setInsets(page, ISLAND);
    await page.click("[data-fit-cart]");
    const foot = page.locator(".ui-panel-foot");
    const packs = foot.locator("[data-fit-coin-packs]");
    // Nothing chosen: earn, or packs; never gold, and what is missing said.
    await expect(foot.locator("[data-fit-missions]")).toBeVisible();
    await expect(packs).toContainText("7,200 short");
    await expect(foot.locator(".is-primary")).toHaveCount(0);
    await laidOut(page, size, "short, nothing chosen");
    await snap(page, info, `shop-cart-packs-${size.name}`);
    // A line the coins reach: its Buy is the gold one.
    await page.click('[data-fit-cart-pick="voltkit-snowcap"]');
    await expect(foot.locator(".is-primary")).toHaveAttribute(
      "data-fit-buy",
      "voltkit-snowcap",
    );
    await laidOut(page, size, "short, one line in reach");
    await snap(page, info, `shop-cart-packs-one-${size.name}`);
    const at = () =>
      page.evaluate(() => ({
        rows: [...document.querySelectorAll(".fit-cart-row")].map(
          (row) => `${row.className} ${row.textContent}`,
        ),
        top: document.querySelector(".fit-body")!.scrollTop,
      }));
    const before = await at();
    await packs.click();
    await expect(page.locator(".coin-packs")).toBeVisible();
    await expect(page.locator(".coin-panel .fit-cart-toggle")).toHaveCount(0);
    await laidOut(page, size, "the packs, over the cart");
    await snap(page, info, `shop-cart-packs-page-${size.name}`);
    await page.click(".coin-panel [data-modal-close]");
    await expect(packs).toBeVisible();
    expect(await at()).toEqual(before);
    await context.close();
  });

test("the end of a long cart comes clear of the bar", async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await openShop(
    page,
    { balance: 20_000 },
    ["galaxy", "borealis"].flatMap((set) =>
      ["aura", "entrance", "victory", "frame"].map((slot) => `${set}-${slot}`),
    ),
  );
  await page.click("[data-fit-cart]");
  await page
    .locator(".fit-body")
    .evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
  await settle(page);
  const note = await box(page, ".fit-cart-note");
  const foot = await box(page, ".ui-panel-foot");
  expect(note.y + note.height).toBeLessThanOrEqual(foot.y);
});

// Spanish's "Comprar todo" ran out of its gold at 667 px (2 Jan 2027).
for (const { id: lang } of LOCALES)
  test(`Buy and Buy all hold their words, whatever the total (${lang})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.addInitScript(
      (id) => localStorage.setItem("ea-locale", id),
      lang,
    );
    await openShop(page, { balance: 90_000 }, ["candy-aura", "galaxy-frame"]);
    await page.click("[data-fit-cart]");
    await page.locator("[data-fit-cart-pick]").first().click();
    await settle(page);
    const room = await page.evaluate(() =>
      [
        ...document.querySelectorAll<HTMLElement>(
          ".fit-room .ui-panel-foot .ui-btn",
        ),
      ].map((button) => {
        const box = button.getBoundingClientRect(),
          words = document.createTreeWalker(button, NodeFilter.SHOW_TEXT),
          range = document.createRange(),
          sides: DOMRect[] = [];
        while (words.nextNode()) {
          const text = words.currentNode as Text;
          // (A 1 px box holds words only for a screen reader.)
          if (text.parentElement!.offsetWidth <= 1) continue;
          // The dearest a cart of a few Legendaries gets.
          if (/^[\d.,]+$/.test(text.data.trim())) text.data = "24,160";
          range.selectNodeContents(text);
          sides.push(range.getBoundingClientRect());
        }
        return Math.min(
          ...sides.map((s) => Math.min(s.left - box.left, box.right - s.right)),
        );
      }),
    );
    expect(room).toHaveLength(2);
    // Past the gold block's own 4 and 8 px of slant.
    expect(Math.min(...room), `room ${room}`).toBeGreaterThanOrEqual(12);
    await snap(page, info, `cart-pair-${lang}`);
    await context.close();
  });
