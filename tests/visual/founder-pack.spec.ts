import { expect, test, type Locator, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { sellCoins } from "./coin-fakes";
import { openLobby, settle, snap } from "./helpers";
import { fakeStore, founderServer } from "./founder-fakes";
import { guestAccount, savesAndComesBack } from "./guest-saves";
import { expectLicense, publishTerms } from "./license-line";
import { expectMarksWhole } from "./marks-cut";
import { shopServer } from "./shop-server";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// The Founder pack's card at the top of the Shop's Today tab
// (docs/founder-pack.md): shown only when the server's switch is on and the
// app has a store; its contents before buying, a gold Buy with the store's
// own price, Restore Purchases beside it; after buying, "Yours!". The store
// and the server are stand-ins (window.__storeFake, window.__founder).
const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 844, height: 390, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];
type Size = (typeof SIZES)[number];
const label = (s: Size) => `${s.width}x${s.height}${s.island ? "-island" : ""}`;

async function openShop(page: Page, size: Size, lang: Locale) {
  await page.addInitScript((id) => localStorage.setItem("ea-locale", id), lang);
  await publishTerms(page);
  await shopServer(page, {});
  const errors = await openLobby(page);
  if (size.island) await setInsets(page, ISLAND);
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  await expect(page.locator(".fit-room")).toBeVisible();
  return errors;
}

/**
 * A title drawn by titleTag: cut words ("…"), or a star alone on a line
 * (each star must sit on the same line as the words next to it).
 */
function titleProblems(tag: Locator) {
  return tag.evaluate((e) => {
    const out: string[] = [];
    const words = e.querySelector(":scope > span")!;
    if (words.scrollWidth > words.clientWidth + 1) out.push("cut");
    const lines = Array.from(words.getClientRects());
    const stars = Array.from(e.querySelectorAll(":scope > i"));
    stars.forEach((star, n) => {
      const r = star.getBoundingClientRect();
      const line = n === 0 ? lines[0] : lines[lines.length - 1];
      const mid = r.top + r.height / 2;
      if (!line || mid < line.top - 2 || mid > line.bottom + 2)
        out.push(`star ${n} alone on a line`);
    });
    return out;
  });
}

/** The title's plate: one line, and inside the stage it stands on. */
function plateProblems(card: Locator) {
  return card.evaluate((c) => {
    const out: string[] = [];
    const words = c.querySelector(".founder-plate .title-tag > span")!;
    const lh = parseFloat(getComputedStyle(words).lineHeight) || 18;
    if (words.getBoundingClientRect().height > lh * 1.5)
      out.push("plate on two lines");
    const plate = c.querySelector(".founder-plate")!.getBoundingClientRect();
    const stage = c.querySelector(".founder-stage")!.getBoundingClientRect();
    if (plate.left < stage.left - 0.5 || plate.right > stage.right + 0.5)
      out.push(
        `plate ${plate.left.toFixed(0)}–${plate.right.toFixed(0)} past the stage ${stage.left.toFixed(0)}–${stage.right.toFixed(0)}`,
      );
    return out;
  });
}

/**
 * The frame's crest (its ::after, above the portrait) inside the card, clear
 * of its edge: the card keeps the shine in (overflow: hidden), so a crest
 * past its top is cut flat.
 */
function crestProblems(card: Locator) {
  return card.evaluate((c) => {
    const frame = c.querySelector(".founder-stage .portrait-frame");
    if (!frame) return [];
    const crest = getComputedStyle(frame, "::after");
    const top = frame.getBoundingClientRect().top + parseFloat(crest.top);
    const edge = c.getBoundingClientRect().top + 2;
    return top < edge
      ? [
          `crest top ${top.toFixed(1)} above the card's inner edge ${edge.toFixed(1)}`,
        ]
      : [];
  });
}

for (const lang of ["en", "es", "vi"] as Locale[])
  for (const size of SIZES)
    test(`the Founder card in ${lang} at ${label(size)}`, async ({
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
        await fakeStore(page);
        await founderServer(page);
        const errors = await openShop(page, size, lang);
        const card = page.locator(".founder-card");
        await expect(card).toBeVisible();
        await settle(page);
        const buy = card.locator("[data-founder-buy]");
        // The card stands out at the top of Today (owner, 15 Dec: "A ·
        // Spotlight"): on the phones it is made for, Buy is in the first
        // screen, before any scrolling.
        if (size.phone && size.width >= 844) {
          const bottom = (await buy.boundingBox())!;
          expect(bottom.y + bottom.height).toBeLessThanOrEqual(size.height);
        }
        await card.scrollIntoViewIfNeeded();
        await settle(page);
        // Contents before buying: coins, frame, aura and title.
        await expect(card.locator(".founder-item")).toHaveCount(4);
        // The title on its plate reads whole, never cut to "…", on one line
        // in every language (owner, 15 Dec: Vietnamese went onto two), and
        // inside the stage.
        const tag = card.locator(".founder-plate .title-tag");
        expect(await titleProblems(tag)).toEqual([]);
        expect(await plateProblems(card)).toEqual([]);
        expect(await crestProblems(card)).toEqual([]);
        await expect(buy).toContainText("$9.99");
        await expect(buy).toHaveClass(/is-primary/);
        await expectLicense(card, lang);
        const restore = card.locator("[data-founder-restore]");
        // Neighbours one height, 44 px touch targets, labels on one line.
        const [b, r] = [
          (await buy.boundingBox())!,
          (await restore.boundingBox())!,
        ];
        expect(b.height).toBeGreaterThanOrEqual(44);
        expect(Math.abs(b.height - r.height)).toBeLessThanOrEqual(1);
        for (const btn of [buy, restore]) {
          const one = await btn.evaluate((e) => {
            const span = e.querySelector("span")!;
            const lh = parseFloat(getComputedStyle(span).lineHeight) || 20;
            return (
              span.getBoundingClientRect().height < lh * 1.6 &&
              span.scrollWidth <= span.clientWidth + 1
            );
          });
          expect(one, await btn.innerText()).toBe(true);
        }
        // Gold room round the label (CLAUDE.md, rule 5): 1.1 em each side.
        const room = await buy.evaluate((e) => {
          const span = e.querySelector("span")!.getBoundingClientRect();
          const icon = e.querySelector("svg")?.getBoundingClientRect();
          const outer = e.getBoundingClientRect();
          const em = parseFloat(getComputedStyle(e).fontSize);
          const left = (icon ? icon.left : span.left) - outer.left;
          return { left: left / em, right: (outer.right - span.right) / em };
        });
        expect(room.left).toBeGreaterThanOrEqual(1.05);
        expect(room.right).toBeGreaterThanOrEqual(1.05);
        expect(
          await layoutProblems(page, {
            inset: size.island ? ISLAND : undefined,
            phone: size.phone,
          }),
        ).toEqual([]);
        await expectMarksWhole(page, `founder-${lang}-${label(size)}`);
        await snap(page, info, `founder-${lang}-${label(size)}`);
        await buy.scrollIntoViewIfNeeded();
        await settle(page);
        await snap(page, info, `founder-${lang}-buttons-${label(size)}`);
        // Each piece the game can draw opens the item preview (owner, 15
        // Dec): the title always, under your name in its lettering; the
        // frame and aura once the Founder art is registered under their ids.
        for (const piece of ["title", "frame", "aura"]) {
          const open = card.locator(`[data-founder-preview="${piece}"]`);
          if (piece === "title") await expect(open).toHaveCount(1);
          if (!(await open.count())) continue;
          // The aura is the stage's floor, under the frame and the plate:
          // a tap on the stage round them (its top corner) opens it.
          await open.click(
            piece === "aura" ? { position: { x: 8, y: 8 } } : undefined,
          );
          const preview = page.locator("[data-item-preview] .item-preview");
          await expect(preview).toBeVisible();
          if (piece === "title")
            await expect(
              preview.locator(".ip-title-art .title-tag"),
            ).toBeVisible();
          await settle(page);
          expect(
            await layoutProblems(page, {
              inset: size.island ? ISLAND : undefined,
              phone: size.phone,
            }),
          ).toEqual([]);
          await snap(
            page,
            info,
            `founder-${lang}-preview-${piece}-${label(size)}`,
          );
          await page.keyboard.press("Escape");
          await expect(page.locator("[data-item-preview]")).toHaveCount(0);
        }
        // Buy: the store's sheet, the server, then the store finishes it.
        await buy.click();
        // The thank-you first (founder-celebration.spec.ts): Later.
        await page.locator("#reward-reveal.is-pack .reveal-next").click();
        await expect(page.locator("#reward-reveal")).toHaveCount(0);
        await expect(card.locator(".founder-owned")).toBeVisible();
        await expect(card.locator("[data-founder-buy]")).toHaveCount(0);
        // Owned: "Yours!" is enough; Restore Purchases goes.
        await expect(card.locator("[data-founder-restore]")).toHaveCount(0);
        expect(await page.evaluate(() => (window as any).__storeCalls)).toEqual(
          [
            ["buy", "6f1c2a8e-3b4d-4e5f-8a9b-0c1d2e3f4a5b"],
            ["finish", "2000000001"],
          ],
        );
        await settle(page);
        await snap(page, info, `founder-${lang}-owned-${label(size)}`);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

/** The card's shine animations (founder.css, "The shine"). */
function shines(page: Page) {
  return page.evaluate(() => {
    const w = window as { __shinesSeen?: Animation[] };
    const now = document
      .getAnimations()
      .filter((a) => (a as CSSAnimation).animationName === "founder-shine");
    // Each run is told by its own Animation object, never by its start
    // time: on a slow renderer the first look can come before the run has
    // started (its startTime still null).
    const seen = (w.__shinesSeen ??= []);
    const runs = now.map((a) => {
      if (!seen.includes(a)) seen.push(a);
      return {
        iterations: a.effect?.getTiming().iterations,
        run: seen.indexOf(a),
      };
    });
    return runs;
  });
}

// The shine (owner, 15 Dec: "thêm vệt sáng lướt qua thẻ luôn đi"): once as
// the card shows, never again on a redraw (the Shop patches its markup in
// place), and none with Reduce motion.
for (const reduced of [false, true])
  test(`the shine plays once as the card shows${reduced ? ": none with Reduce motion" : ", not again on a redraw"}`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      reducedMotion: reduced ? "reduce" : "no-preference",
    });
    try {
      const page = await context.newPage();
      await fakeStore(page);
      await founderServer(page);
      await openShop(page, SIZES[1], "en");
      const card = page.locator(".founder-card");
      await expect(card).toBeVisible();
      if (reduced) {
        expect(await shines(page)).toEqual([]);
        return;
      }
      const first = await shines(page);
      expect(first.map((s) => s.iterations)).toEqual([1]);
      // A redraw: Restore asks the store, then says what it found.
      await card.evaluate((e) => ((e as any).__kept = true));
      await card.locator("[data-founder-restore]").click();
      await expect(card.locator(".founder-note")).toBeVisible();
      expect(await card.evaluate((e) => (e as any).__kept)).toBe(true);
      const after = await shines(page);
      // The same run, or none left once it ended: never a new one.
      expect(after.map((s) => s.run)).toEqual(
        after.length ? [first[0].run] : [],
      );
    } finally {
      await context.close();
    }
  });

test("no card while the server's switch is off, or without a store", async ({
  browser,
}) => {
  for (const [on, store] of [
    [false, true],
    [true, false],
  ] as const) {
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
    });
    try {
      const page = await context.newPage();
      if (store) await fakeStore(page);
      await founderServer(page, on);
      await openShop(page, SIZES[1], "en");
      await expect(
        page.locator(".fit-room [data-section='today']"),
      ).toBeVisible();
      await page.waitForTimeout(300);
      await expect(page.locator(".founder-card")).toHaveCount(0);
    } finally {
      await context.close();
    }
  }
});

for (const [lang, size] of [
  ["vi", SIZES[0]],
  ["es", SIZES[0]],
  ["en", SIZES[1]],
  ["vi", SIZES[2]],
  ["en", SIZES[3]],
] as const)
  test(`a guest sees why they can't buy yet, a way to save the account, and Restore (${lang} at ${label(size)})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      // With the coin packs on sale too, so there is another tab to miss.
      await sellCoins(page, { guest: true });
      await page.addInitScript(() => {
        (window as any).__founder = {
          enabled: true,
          owned: false,
          canBuy: false,
          accountToken: null,
        };
      });
      await guestAccount(page);
      await openShop(page, size, lang);
      const card = page.locator(".founder-card");
      await expect(card.locator(".founder-guest")).toBeVisible();
      await expect(card.locator("[data-founder-buy]")).toHaveCount(0);
      await expect(card.locator("[data-founder-restore]")).toBeVisible();
      const save = card.locator("[data-save-account]");
      await save.scrollIntoViewIfNeeded();
      await settle(page);
      expect(await layoutProblems(page, { phone: size.phone })).toEqual([]);
      await snap(page, info, `founder-${lang}-guest-${label(size)}`);
      await savesAndComesBack(page, save, card);
      await expect(
        page.locator('.fit-room [data-ui-section="today"]'),
      ).toHaveAttribute("aria-selected", "true");
    } finally {
      await context.close();
    }
  });

// The store gives no price (the product isn't approved yet, no network):
// nothing is offered, never a card with a dead Buy; a pack bought before can
// still be restored from the row at the tab's foot (founderRestoreRow).
for (const [lang, size] of [
  ["en", SIZES[0]],
  ["es", SIZES[0]],
  ["vi", SIZES[0]],
  ["vi", SIZES[1]],
  ["en", SIZES[2]],
  ["en", SIZES[3]],
] as [Locale, Size][])
  test(`no price from the store: no card, only Restore (${lang} at ${label(size)})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await fakeStore(page, null);
      await founderServer(page);
      const errors = await openShop(page, size, lang);
      const row = page.locator(".founder-restore");
      const restore = row.locator("[data-founder-restore]");
      await expect(restore).toBeEnabled();
      await expect(page.locator(".founder-card")).toHaveCount(0);
      await expect(page.locator("[data-founder-buy]")).toHaveCount(0);
      await restore.scrollIntoViewIfNeeded();
      await settle(page);
      expect((await restore.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const problems = () =>
        layoutProblems(page, {
          inset: size.island ? ISLAND : undefined,
          phone: size.phone,
        });
      expect(await problems()).toEqual([]);
      const name = `founder-${lang}-no-price-${label(size)}`;
      await expectMarksWhole(page, name);
      await snap(page, info, name);
      // Nothing to restore: it says so in the row.
      await restore.click();
      const note = row.locator(".founder-note");
      await expect(note).toBeVisible();
      await note.scrollIntoViewIfNeeded();
      await settle(page);
      expect(await problems()).toEqual([]);
      await snap(page, info, `${name}-nothing`);
      // The price comes: the next time the Shop opens, so does the card.
      await page.evaluate(() => ((window as any).__storePrice = "$9.99"));
      await page.locator(".fit-room .ui-close").first().click();
      await expect(page.locator(".fit-room")).toBeHidden();
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      await expect(page.locator("[data-founder-buy]")).toContainText("$9.99");
      await expect(row).toHaveCount(0);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("no price from the store: an owner still sees the pack is theirs", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
  });
  try {
    const page = await context.newPage();
    await fakeStore(page, null);
    await page.addInitScript(() => {
      (window as any).__founder = {
        enabled: true,
        owned: true,
        canBuy: false,
        accountToken: null,
      };
    });
    await openShop(page, SIZES[1], "en");
    await expect(page.locator(".founder-card .founder-owned")).toBeVisible();
    await expect(page.locator(".founder-restore")).toHaveCount(0);
  } finally {
    await context.close();
  }
});

// One store account, two game accounts (TestFlight, 18 Dec): the store hands
// back a purchase made for another game account, and the server answers 409
// in English (iap/founder-routes.ts), shown in the player's language. The card tells
// the player where the pack is, never "unlocked"; no thank-you, Buy and
// Restore stay.
for (const [lang, size, words] of [
  ["vi", SIZES[0], "cho một tài khoản game khác"],
  ["es", SIZES[0], "para otra cuenta del juego"],
  ["en", SIZES[1], "for another game account"],
] as const)
  test(`a purchase of another game account says where it is (${lang} at ${label(size)})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await fakeStore(page);
      await founderServer(page);
      await page.addInitScript(() => {
        (window as any).__founderReply = {
          status: 409,
          body: {
            error:
              "This store account already bought the pack for another game account, so it lives there. Sign in to that one and tap Restore purchases.",
          },
        };
      });
      const errors = await openShop(page, size, lang);
      const card = page.locator(".founder-card");
      await card.locator("[data-founder-buy]").click();
      const note = card.locator(".founder-note");
      await expect(note).toContainText(words);
      await expect(page.locator("#reward-reveal")).toHaveCount(0);
      await expect(card.locator(".founder-owned")).toHaveCount(0);
      await expect(card.locator("[data-founder-buy]")).toBeEnabled();
      await expect(card.locator("[data-founder-restore]")).toBeEnabled();
      // The store's transaction is finished: the server has it.
      expect(await page.evaluate(() => (window as any).__storeCalls)).toEqual([
        ["buy", "6f1c2a8e-3b4d-4e5f-8a9b-0c1d2e3f4a5b"],
        ["finish", "2000000001"],
      ]);
      await note.scrollIntoViewIfNeeded();
      await settle(page);
      expect(await layoutProblems(page, { phone: true })).toEqual([]);
      await expectMarksWhole(
        page,
        `founder-${lang}-other-account-${label(size)}`,
      );
      await snap(page, info, `founder-${lang}-other-account-${label(size)}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
