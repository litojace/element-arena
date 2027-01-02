import { expect, test, type Page } from "@playwright/test";
import { openLobby, settle, skipTour } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
import { shopServer } from "./shop-server";
import { sellCoins } from "./coin-fakes";

// The Shop's head (owner, 1 Jan 2027: "vị trí giỏ hàng mới nhớ account for
// chỗ nạp xu"): every tab, the cart with its count and the × in one row, in
// every language and size, where coin packs are sold and where they are not.
const LANGS = ["en", "vi", "es", "zh-Hans", "ja", "ko"];
const SIZES = [
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 852, height: 393, island: true },
  { width: 1024, height: 768 },
  { width: 1180, height: 820 },
  { width: 1440, height: 900 },
];
/** Enough known things for a two-digit count. */
const TWELVE = ["galaxy", "borealis", "winter"].flatMap((set) =>
  ["aura", "entrance", "victory", "frame"].map((slot) => `${set}-${slot}`),
);

/** What is wrong with the row as it stands, in words. */
const headProblems = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [];
    const head = document.querySelector(".fit-head")!;
    const tabs = head.querySelector(".ui-tabs")!;
    const box = (el: Element) => el.getBoundingClientRect();
    const over = tabs.scrollWidth - tabs.clientWidth;
    if (over > 0) out.push(`the tabs scroll by ${over} px`);
    const row = [
      ...tabs.querySelectorAll('[role="tab"]'),
      head.querySelector(".fit-cart-btn")!,
      head.querySelector("[data-ui-close]")!,
    ];
    // Where each one's ink is: a tab's words (the chosen one's box leans
    // over its neighbors' edges), a button's box.
    const ink = (el: Element) => {
      if (el.getAttribute("role") !== "tab") return box(el);
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getBoundingClientRect();
    };
    row.forEach((el, i) => {
      const name = el.getAttribute("data-ui-section") ?? el.className;
      if (i && ink(el).left - ink(row[i - 1]).right < -0.5)
        out.push(`${name} lies over its neighbor`);
      // Every word whole in its tab. (The coin's own word may give way.)
      const tab = el.getAttribute("role") === "tab" && name !== "coins";
      if (
        tab &&
        (ink(el).left < box(el).left - 0.5 ||
          ink(el).right > box(el).right + 0.5)
      )
        out.push(`${name} is cut`);
    });
    const coin = head.querySelector(".fit-tab-coin");
    if (coin && (box(coin).width < 10 || box(coin).right > box(tabs).right))
      out.push("the coin is cut");
    // The coin alone (its word gives way where the row is short): a finger's
    // room that leaves the last word its own, the coin midway to the cart, and
    // its name still said.
    const coins = coin?.closest<HTMLElement>('[role="tab"]');
    if (coin && coins?.getAttribute("aria-selected") === "false") {
      const word = coins.querySelector(".ui-tab-lead > span")!;
      const pets = coins.previousElementSibling!;
      const presses = (el: Element, from: number, to: number) => {
        const y = box(coin).top + box(coin).height / 2;
        let px = 0;
        for (let x = from; x < to; x += 0.5) {
          const hit = document.elementFromPoint(x, y);
          if (hit && el.contains(hit)) px += 0.5;
        }
        return px;
      };
      const wide = presses(coins, box(coins).left - 30, box(coins).right + 30);
      if (wide < 43) out.push(`the coin takes a finger on ${wide} px`);
      const words = ink(pets);
      if (presses(pets, words.left, words.right) < words.width - 1.5)
        out.push("the coin's press area covers the last word");
      if (!coins.title || !coins.textContent!.includes(coins.title))
        out.push("the coin has no name");
      if (
        box(word).top >= box(coins).bottom - 4 ||
        box(word).top > box(coin).bottom
      ) {
        const before = box(coin).left - words.right;
        const after =
          box(head.querySelector(".fit-cart-btn > svg")!).left -
          box(coin).right;
        if (innerWidth <= 700 && Math.abs(before - after) > 6)
          out.push(`the coin is off the middle: ${before}, ${after}`);
      }
      const cart = head.querySelector(".fit-cart-btn")!;
      const cartWide = presses(cart, box(cart).left - 20, box(cart).right + 20);
      if (cartWide < 43) out.push(`the cart takes a finger on ${cartWide} px`);
    }
    const count = head.querySelector(".fit-cart-count")!;
    if (box(count).right > box(row[row.length - 1]).left)
      out.push("the count lies over the ×");
    if (box(row[row.length - 1]).right > box(head).right + 0.5)
      out.push("the × leaves the head");
    return out;
  });

for (const coins of [true, false])
  for (const lang of LANGS)
    test(`one row for all of it (${lang}, packs ${coins ? "on" : "off"})`, async ({
      page,
    }) => {
      // Six sizes and up to three tabs each: about a minute here.
      test.setTimeout(240_000);
      await skipTour(page);
      await page.addInitScript(
        ([l, kept]) => {
          localStorage.setItem("ea-locale", l);
          const get = Storage.prototype.getItem;
          Storage.prototype.getItem = function (key) {
            const own = get.call(this, key);
            return key.startsWith("ea-shop-cart:") && own === null ? kept : own;
          };
        },
        [lang, JSON.stringify(TWELVE)],
      );
      await page.setViewportSize(SIZES[0]);
      if (coins) await sellCoins(page);
      await shopServer(page);
      await openLobby(page);
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      await expect(page.locator(".fit-cart-count")).toHaveText("12");
      await expect(page.locator('[data-ui-section="coins"]')).toHaveCount(
        coins ? 1 : 0,
      );
      await settle(page);
      const wrong: string[] = [];
      for (const { island, ...size } of SIZES) {
        await page.setViewportSize(size);
        await setInsets(
          page,
          island ? ISLAND : { top: 0, right: 0, bottom: 0, left: 0 },
        );
        const spots: number[] = [];
        for (const section of ["today", "collections", coins && "coins"]) {
          if (!section) continue;
          await page.click(`[data-ui-section="${section}"]`);
          // Two frames: the row laid out at this size, on this tab.
          await page.evaluate(
            () =>
              new Promise((r) =>
                requestAnimationFrame(() => requestAnimationFrame(r)),
              ),
          );
          const at = `${size.width}x${size.height} ${section}`;
          wrong.push(...(await headProblems(page)).map((p) => `${at}: ${p}`));
          spots.push(
            await page
              .locator(".fit-cart-btn")
              .evaluate((el) => el.getBoundingClientRect().x),
          );
        }
        if (Math.max(...spots) - Math.min(...spots) > 0.5)
          wrong.push(`${size.width}: the cart moves (${spots.join(", ")})`);
      }
      expect(wrong).toEqual([]);
    });
