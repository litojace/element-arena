import { expect, test, type Page } from "@playwright/test";
import { openLobby, settle, skipTour } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
import { shopServer } from "./shop-server";
import { sellCoins } from "./coin-fakes";

// The Shop's head: every tab, the cart with its count and the × in one row, in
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
      // Every word whole in its tab.
      const tab = el.getAttribute("role") === "tab";
      if (
        tab &&
        (ink(el).left < box(el).left - 0.5 ||
          ink(el).right > box(el).right + 0.5)
      )
        out.push(`${name} is cut`);
    });
    // The cart takes a finger, and the word before it keeps its own.
    const cart = head.querySelector(".fit-cart-btn")!;
    const y = box(cart).top + box(cart).height / 2;
    let px = 0;
    for (let x = box(cart).left - 20; x < box(cart).right + 20; x += 0.5) {
      const hit = document.elementFromPoint(x, y);
      if (hit && cart.contains(hit)) px += 0.5;
    }
    if (px < 43) out.push(`the cart takes a finger on ${px} px`);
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
      // Where packs are sold, the way to them is the balance's "+" in the top
      // bar (coin-plus.spec.ts): the head is the same five tabs either way.
      await expect(page.locator(".fit-head [role=tab]")).toHaveCount(5);
      await settle(page);
      const wrong: string[] = [];
      for (const { island, ...size } of SIZES) {
        await page.setViewportSize(size);
        await setInsets(
          page,
          island ? ISLAND : { top: 0, right: 0, bottom: 0, left: 0 },
        );
        const spots: number[] = [];
        for (const section of ["today", "collections", "pets"]) {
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
