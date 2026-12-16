import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { FOUNDER_PACK } from "../../packages/shared/src/founder-pack";
import {
  createRoom,
  openHub,
  openLobby,
  openPlayPanel,
  pickRoomMode,
  pushUntilBattle,
  settle,
  snap,
} from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// The Founder pack's three rewards as they show (the owner's pick of
// 15 Dec 2026, docs/founder/): the Keystone frame on the player card, the
// Founder title in its supporter look, and the Founder aura worn in a duel.
const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 844, height: 390, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];
type Size = (typeof SIZES)[number];
const label = (s: Size) => `${s.width}x${s.height}${s.island ? "-island" : ""}`;
const RAIDS = {
  clears: 0,
  totalClears: 0,
  highestPeril: 0,
  bestSeconds: null,
  titles: [],
  cosmetics: [],
  bosses: {},
  loadout: { frame: FOUNDER_PACK.frameId },
};

/** The Lobby as a Founder: the frame worn, the title on. */
async function asFounder(page: Page, size: Size, lang: Locale = "en") {
  await page.addInitScript(
    ({ raids, title, lang }) => {
      const w = window as any;
      w.__raids = raids;
      w.__accountPatch = { title, titleColor: "#8c9bff" };
      localStorage.setItem("ea-locale", lang);
    },
    { raids: RAIDS, title: FOUNDER_PACK.title, lang },
  );
  const errors = await openLobby(page);
  if (size.island) await setInsets(page, ISLAND);
  return errors;
}
async function openCard(page: Page) {
  await page.click("#account-profile");
  const card = page.locator(".profile-panel .pf-card");
  await expect(card).toBeVisible();
  await settle(page);
  return card;
}

for (const size of SIZES)
  test(`the Founder frame on the player card at ${label(size)}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      const errors = await asFounder(page, size);
      // In the Lobby's corner too.
      await expect(
        page.locator(
          `#account-profile [data-portrait-frame="${FOUNDER_PACK.frameId}"]`,
        ),
      ).toBeVisible();
      const card = await openCard(page);
      const frame = card.locator(
        `[data-portrait-frame="${FOUNDER_PACK.frameId}"]`,
      );
      await expect(frame).toBeVisible();
      // Its own ring and crest, still (owner, 15 Dec: no effect), the
      // whole frame on the card.
      const art = await frame.evaluate((el) => {
        const before = getComputedStyle(el, "::before"),
          after = getComputedStyle(el, "::after");
        const card = el.closest(".pf-card")!.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        // The crest reaches 30% above the portrait, the ring 20% round it.
        return {
          ring: before.backgroundImage,
          crest: after.backgroundImage,
          moving: [before.animationName, after.animationName].filter(
            (n) => n && n !== "none",
          ),
          inside:
            r.left - r.width * 0.2 >= card.left - 1 &&
            r.right + r.width * 0.2 <= card.right + 1 &&
            r.top - r.width * 0.3 >= card.top - 1,
        };
      });
      // The pictures (Vite may inline them): the indigo band, the gem.
      const founder = (img: string) =>
        /collection-founder-|2b3480/i.test(decodeURIComponent(img));
      expect(founder(art.ring), art.ring.slice(0, 80)).toBe(true);
      expect(founder(art.crest), art.crest.slice(0, 80)).toBe(true);
      expect(art.moving).toEqual([]);
      expect(art.inside).toBe(true);
      expect(
        await layoutProblems(page, {
          inset: size.island ? ISLAND : undefined,
          phone: size.phone,
        }),
      ).toEqual([]);
      await snap(page, info, `founder-frame-card-${label(size)}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

for (const lang of ["en", "vi", "es", "zh-Hans", "ja", "ko"] as Locale[])
  test(`the Founder title on the player card in ${lang} at 667x375`, async ({
    browser,
  }, info) => {
    const size = SIZES[0];
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const errors = await asFounder(page, size, lang);
      const card = await openCard(page);
      const tag = card.locator(".title-tag").first();
      await expect(tag).toHaveAttribute("data-look", "supporter");
      // Its words whole, and a drawn heart either side.
      const shape = await tag.evaluate((el) => {
        const words = el.querySelector(":scope > span") as HTMLElement;
        const hearts = [...el.querySelectorAll(".title-heart")].map((h) => {
          const r = h.getBoundingClientRect();
          return r.width > 4 && r.height > 4;
        });
        return {
          whole: words.scrollWidth <= words.clientWidth + 1,
          hearts,
          paint: getComputedStyle(words).backgroundImage,
        };
      });
      expect(shape.whole).toBe(true);
      expect(shape.hearts).toEqual([true, true]);
      // The Founder colour lights the letters, never Legendary's gold.
      expect(shape.paint).not.toContain("255, 191, 60");
      await expectMarksWhole(page, `founder-title-${lang}`);
      await snap(page, info, `founder-title-${lang}-667x375`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

for (const size of SIZES)
  test(`the Founder aura worn in a duel at ${label(size)}`, async ({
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
      // Which aura the battle draws (collection-fx.ts), counted per frame.
      await page.addInitScript(() => ((window as any).__fxSeen = new Set()));
      await page.route(/\/skins\/collection-fx\.ts(?:\?|$)/, async (route) => {
        const response = await route.fetch();
        const marker =
          "if (!drawCollectionAuraBase(g, id, x, y, now, reduced, front, flat, lift, lavish)) return false;";
        const body = await response.text();
        expect(body).toContain(marker);
        await route.fulfill({
          response,
          body: body.replace(
            marker,
            'globalThis.__fxSeen?.add("aura:" + id);' + marker,
          ),
        });
      });
      const errors = await openHub(page);
      if (size.island) await setInsets(page, ISLAND);
      await page.evaluate((aura) => {
        const w = window as any;
        w.__room("pvp", { mode: "duel", phase: "lobby" });
        w.__snap.players.find((p: any) => p.id === "me").raidLook = { aura };
      }, FOUNDER_PACK.auraId);
      await openPlayPanel(page);
      await pickRoomMode(page, "duel");
      await createRoom(page);
      await page.evaluate(() => {
        const w = window as any;
        w.__snap.phase = "playing";
        w.__snap.remaining = 90;
        w.__push();
      });
      await pushUntilBattle(page);
      await expect
        .poll(async () => {
          await page.evaluate(() => (window as any).__push());
          return page.evaluate(() => [...(window as any).__fxSeen]);
        })
        .toContain(`aura:${FOUNDER_PACK.auraId}`);
      await snap(page, info, `founder-aura-duel-${label(size)}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
