import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import {
  STORY_ENTRANCE,
  STORY_FRAMES,
} from "../../packages/shared/src/journey";
import { C1_KEEPER_TITLE } from "../../packages/shared/src/story/chapters/c1";
import { KEEPER_TITLES } from "../../packages/shared/src/story/keeper-titles";
import { RAID_BOSSES } from "../../packages/shared/src/raid-roster";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import {
  createRoom,
  openHub,
  openLobby,
  openPlayModes,
  openPlayPanel,
  pickRoomMode,
  pushUntilBattle,
  settle,
  skipTour,
  snap,
} from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// Story mode's own prizes as they show (docs/story-rewards.md): chapter 1's
// Stonewool frame on the player card and in the Lobby's corner, the
// Keeper's title on the card, and the Trail's End entrance greeting at the
// start of a duel.
const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 844, height: 390, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];
type Size = (typeof SIZES)[number];
const label = (s: Size) => `${s.width}x${s.height}${s.island ? "-island" : ""}`;
const raids = (loadout: Record<string, string>) => ({
  clears: 0,
  totalClears: 0,
  highestPeril: 0,
  bestSeconds: null,
  titles: [],
  cosmetics: [],
  bosses: {},
  loadout,
});

type Chapter = keyof typeof STORY_FRAMES;
/** The Lobby with a chapter's frame worn and its Keeper's title on. */
async function asStoryHero(
  page: Page,
  size: Size,
  lang: Locale = "en",
  chapter: Chapter = "c1",
) {
  await page.addInitScript(
    ({ raids, title, titleColor, lang }) => {
      const w = window as any;
      w.__raids = raids;
      w.__accountPatch = { title, titleColor };
      localStorage.setItem("ea-locale", lang);
    },
    {
      raids: raids({ frame: STORY_FRAMES[chapter].id }),
      title: KEEPER_TITLES[chapter].title,
      titleColor: RAID_BOSSES[KEEPER_TITLES[chapter].keeper].color,
      lang,
    },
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

// Every chapter's frame as a player wears it: its own ring and crest on the
// card and in the Lobby's corner, Epic, inside the card. A new chapter's
// frame is checked here by being in STORY_FRAMES.
for (const size of SIZES.filter((s) => s.width === 667 || !s.phone))
  test(`each chapter's frame on the player card at ${label(size)}`, async ({
    browser,
  }, info) => {
    test.setTimeout(240_000);
    const drawn = new Set<string>();
    for (const chapter of Object.keys(STORY_FRAMES) as Chapter[]) {
      const { id } = STORY_FRAMES[chapter];
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        const errors = await asStoryHero(page, size, "en", chapter);
        await expect(
          page.locator(`#account-profile [data-portrait-frame="${id}"]`),
        ).toBeVisible();
        const card = await openCard(page);
        const frame = card.locator(`[data-portrait-frame="${id}"]`);
        await expect(frame, chapter).toHaveAttribute("data-tier", "epic");
        const art = await frame.evaluate((el) => {
          const picture = (ps: string) =>
            getComputedStyle(el, ps).backgroundImage;
          return { ring: picture("::before"), crest: picture("::after") };
        });
        for (const picture of [art.ring, art.crest]) {
          expect(picture, `${chapter}: no picture`).toContain("url(");
          expect(drawn.has(picture), `${chapter}: another's art`).toBe(false);
          drawn.add(picture);
        }
        await snap(page, info, `story-frame-${chapter}-card-${label(size)}`);
        expect(errors, chapter).toEqual([]);
      } finally {
        await context.close();
      }
    }
  });

for (const size of SIZES)
  test(`the Stonewool frame on the player card at ${label(size)}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      const errors = await asStoryHero(page, size);
      // In the Lobby's corner too.
      await expect(
        page.locator(
          `#account-profile [data-portrait-frame="${STORY_FRAMES.c1.id}"]`,
        ),
      ).toBeVisible();
      await snap(page, info, `stonewool-frame-lobby-${label(size)}`);
      const card = await openCard(page);
      const frame = card.locator(
        `[data-portrait-frame="${STORY_FRAMES.c1.id}"]`,
      );
      await expect(frame).toBeVisible();
      await expect(frame).toHaveAttribute("data-tier", "epic");
      // Its own ring and crest, still like every frame, whole on the card.
      const art = await frame.evaluate((el) => {
        const before = getComputedStyle(el, "::before"),
          after = getComputedStyle(el, "::after");
        const card = el.closest(".pf-card")!.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        // The crest reaches 29% above the portrait, the ring 20% round it.
        return {
          ring: before.backgroundImage,
          crest: after.backgroundImage,
          moving: [before.animationName, after.animationName].filter(
            (n) => n && n !== "none",
          ),
          inside:
            r.left - r.width * 0.2 >= card.left - 1 &&
            r.right + r.width * 0.2 <= card.right + 1 &&
            r.top - r.width * 0.29 >= card.top - 1,
        };
      });
      // The pictures (Vite may inline them): the stone band, the amber.
      const stonewool = (img: string) =>
        /collection-stonewool-|d9a35b/i.test(decodeURIComponent(img));
      expect(stonewool(art.ring), art.ring.slice(0, 80)).toBe(true);
      expect(stonewool(art.crest), art.crest.slice(0, 80)).toBe(true);
      expect(art.moving).toEqual([]);
      expect(art.inside).toBe(true);
      expect(
        await layoutProblems(page, {
          inset: size.island ? ISLAND : undefined,
          phone: size.phone,
        }),
      ).toEqual([]);
      await snap(page, info, `stonewool-frame-card-${label(size)}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

for (const lang of ["vi", "es"] as Locale[])
  test(`the Keeper's title on the player card in ${lang} at 667x375`, async ({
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
      const errors = await asStoryHero(page, size, lang);
      const card = await openCard(page);
      const tag = card.locator(".title-tag").first();
      await expect(tag).toHaveAttribute("data-tier", "rare");
      // In the player's language, not the English name.
      await expect(tag).not.toContainText(C1_KEEPER_TITLE);
      await expectMarksWhole(page, `story-title-${lang}`);
      await snap(page, info, `story-title-${lang}-667x375`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

for (const size of [SIZES[1], SIZES[3]])
  test(`the Trail's End entrance greets a duel at ${label(size)}`, async ({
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
      // Which entrance the battle plays (collection-fx.ts), once it draws.
      await page.addInitScript(() => ((window as any).__fxSeen = new Set()));
      await page.route(/\/skins\/collection-fx\.ts(?:\?|$)/, async (route) => {
        const response = await route.fetch();
        // Served as plain JavaScript (Vite strips the types).
        const marker = "drawn.draw(under, x, y, sc, t, front, flat, plain);";
        const body = await response.text();
        expect(body).toContain(marker);
        await route.fulfill({
          response,
          body: body.replace(
            marker,
            'globalThis.__fxSeen?.add("entrance:" + id);' + marker,
          ),
        });
      });
      const errors = await openHub(page);
      await page.evaluate((entrance) => {
        const w = window as any;
        w.__room("pvp", { mode: "duel", phase: "lobby" });
        w.__snap.players.find((p: any) => p.id === "me").raidLook = {
          entrance,
        };
      }, STORY_ENTRANCE.id);
      await openPlayPanel(page);
      await pickRoomMode(page, "duel");
      await createRoom(page);
      // The round starts: the greeting plays the entrance.
      await page.evaluate(() => {
        const w = window as any;
        w.__snap.phase = "countdown";
        w.__snap.remaining = 3;
      });
      await pushUntilBattle(page);
      await expect
        .poll(async () => {
          await page.evaluate(() => (window as any).__push());
          return page.evaluate(() => [...(window as any).__fxSeen]);
        })
        .toContain(`entrance:${STORY_ENTRANCE.id}`);
      await snap(page, info, `trails-end-duel-${label(size)}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// The Keeper's card on the trail shows its title as a prize, whole in the
// longest languages: it wraps, never "…".
const TRAIL_STATE = buildStoryState(
  {
    stages: [
      { id: "c1-t1", stars: 7, bestSeconds: 61, clears: 2, encore: false },
    ],
    claims: ["stage:c1-t1"],
  },
  [{ chapter: "c1", released: true }],
  STORY_CONTENT,
  STORY_CHAPTERS,
);
/** Every stage before the Keeper's won: theirs stands open. */
const KEEPER_OPEN = buildStoryState(
  {
    stages: STORY_CHAPTERS[0]!.stages
      .filter((s) => s.id !== "c1-t8")
      .map((s) => ({
        id: s.id,
        stars: 1,
        bestSeconds: 61,
        clears: 1,
        encore: false,
      })),
    claims: [],
  },
  [{ chapter: "c1", released: true }],
  STORY_CONTENT,
  STORY_CHAPTERS,
);
const DO: Partial<Record<Locale, string>> = { vi: "ĐÔ", es: "DO" };
for (const lang of ["vi", "es"] as Locale[])
  test(`the Keeper's card shows its title whole in ${lang} at 667x375`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await skipTour(page);
      await page.addInitScript(
        ({ state, lang }) => {
          (window as any).__story = state;
          localStorage.setItem("ea-locale", lang);
        },
        { state: KEEPER_OPEN, lang },
      );
      const errors = await openHub(page);
      await openPlayModes(page);
      await page.locator('.play-modes [data-play="story"]').click();
      await page.click("[data-wm-trail]");
      await expect(page.locator(".wt-view[data-settled]")).toHaveCount(1, {
        timeout: 15000,
      });
      await page.locator(".wt-view").focus();
      await page.keyboard.press("End");
      await page
        .locator('.wt-view [data-wm-stop="c1-t8"]')
        .evaluate((e) => (e as HTMLElement).click());
      const prize = page.locator(".wm-card .wm-prize.is-title");
      await expect(prize).toBeVisible();
      await settle(page);
      // Whole: no word runs past its box, and the button sits in the card.
      const fit = await prize.evaluate((b) => {
        const words = b.querySelector(".title-tag > span:not(.title-edge)")!;
        const card = b.closest(".wm-card")!.getBoundingClientRect();
        const r = b.getBoundingClientRect();
        return {
          cut: words.scrollWidth > words.clientWidth + 1,
          inside: r.left >= card.left - 1 && r.right <= card.right + 1,
          tall: r.height >= 44,
        };
      });
      expect(fit).toEqual({ cut: false, inside: true, tall: true });
      // The Keeper's note is there too, in the card (docs/keeper-notes.md).
      const note = page.locator(".wm-card .note-chip");
      await expect(note).toContainText(DO[lang]!);
      // It ends the title's row, not a row of its own with a hole under it.
      const [a, b] = [
        (await note.boundingBox())!,
        (await prize.boundingBox())!,
      ];
      expect(Math.abs(a.y + a.height / 2 - b.y - b.height / 2)).toBeLessThan(2);
      expect(a.x).toBeGreaterThanOrEqual(b.x + b.width);
      // With all it gives, PLAY is still in view on the smallest phone.
      const play = (await page
        .locator(".wm-card [data-wm-play]")
        .boundingBox())!;
      expect(play.height).toBeGreaterThanOrEqual(44);
      expect(play.y + play.height).toBeLessThanOrEqual(375);
      expect(await layoutProblems(page, { phone: true })).toEqual([]);
      await expectMarksWhole(page, `story-keeper-title-${lang}`);
      await snap(page, info, `story-keeper-title-${lang}-667x375`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// The 12-star chest's card shows the Stonewool frame as a prize: the
// crest's crystal tips and the ring stay inside the button, clear of its
// edge (CLAUDE.md rule 11; LEAD review of PR B, 21 Dec 2026).
for (const size of SIZES)
  test(`the 12-star chest's frame prize sits whole in its button at ${label(size)}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await skipTour(page);
      await page.addInitScript((state) => {
        (window as any).__story = state;
      }, TRAIL_STATE);
      const errors = await openHub(page);
      await openPlayModes(page);
      await page.locator('.play-modes [data-play="story"]').click();
      await page.click("[data-wm-trail]");
      await expect(page.locator(".wt-view[data-settled]")).toHaveCount(1, {
        timeout: 15000,
      });
      await page
        .locator('.wt-chest[data-wm-chest="12"]')
        .evaluate((e) => (e as HTMLElement).click());
      const prize = page.locator(
        `.wm-card.is-chest .wm-prize.is-item[data-wm-item="${STORY_FRAMES.c1.id}"]`,
      );
      await expect(prize).toBeVisible();
      await settle(page);
      const room = await prize.evaluate((b) => {
        const pic = b.querySelector<HTMLElement>(".raid-cosmetic-preview")!;
        const r = pic.getBoundingClientRect();
        const box = b.getBoundingClientRect();
        const edge = parseFloat(getComputedStyle(b).borderTopWidth);
        const ring = getComputedStyle(pic, "::before");
        const crest = getComputedStyle(pic, "::after");
        const crestTop = r.top + parseFloat(crest.top);
        const ringTop = r.top + parseFloat(ring.top);
        const ringBottom = r.bottom - parseFloat(ring.bottom);
        const ringLeft = r.left + parseFloat(ring.left);
        const ringRight = r.right - parseFloat(ring.right);
        return Math.min(
          Math.min(crestTop, ringTop) - (box.top + edge),
          box.bottom - edge - ringBottom,
          ringLeft - (box.left + edge),
          box.right - edge - ringRight,
        );
      });
      expect(room).toBeGreaterThanOrEqual(2);
      await snap(page, info, `story-chest-frame-prize-${label(size)}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
