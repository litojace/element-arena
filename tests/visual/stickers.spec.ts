import { expect, test, type Locator, type Page } from "@playwright/test";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { CHAT_EMOTES } from "../../packages/shared/src/chat";
import { STICKER_PACKS } from "../../packages/shared/src/stickers";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { closeContext } from "./close-context";
import {
  allowBrowse,
  createRoom,
  exposeBattleGame,
  openHub,
  openPlaza,
  openPlayModes,
  openPlayPanel,
  pushUntilBattle,
  settle,
  snap,
} from "./helpers";
import {
  battle,
  listen,
  opened,
  overHead,
  painted,
  said,
  sent,
  type StickerScreen,
} from "./sticker-page";
import { expectMarksWhole } from "./marks-cut";
import { snapStill } from "./still-snap";
import { comicsRead } from "./story-comics-read";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// Story mode's comic stickers (docs/story-stickers.md): the row in a
// battle's quick chat, the tray in the chat drawer, the row under the
// Plaza's wheel, and a sticker over a head. A player without a pack sees
// exactly what they saw before.
const SIZES = [
  { width: 667, height: 375, phone: true, island: false, lang: "en" },
  { width: 667, height: 375, phone: true, island: false, lang: "vi" },
  { width: 667, height: 375, phone: true, island: false, lang: "es" },
  { width: 852, height: 393, phone: true, island: true, lang: "en" },
  { width: 1440, height: 900, phone: false, island: false, lang: "en" },
] as const;
const label = (s: StickerScreen) =>
  `${s.width}x${s.height}${s.island ? "-island" : ""}-${s.lang}`;
/** Every pack a player can own without having finished the story, from the
 * catalogue: a new chapter's pack is in every test here by itself. */
const PACKS = STICKER_PACKS.filter((pack) => !pack.secret);
const ALL = PACKS.map((pack) => pack.item);
/** The newest one's four, first in the tray and at hand until you pick. */
const [N1, N2, N3, N4] = PACKS.at(-1)!.stickers.map((sticker) => sticker.id);
/** What an older game reads for a sticker. */
const standIn = (id: string) =>
  PACKS.flatMap((pack) => pack.stickers).find((s) => s.id === id)!.standIn;

/** Page px between the one sticker on show and a badge under it. */
const gapOver = async (page: Page, badge: Locator) => {
  const bottom = await page.evaluate(() => {
    const scene = (window as any).__battle.scene.getScenes(true)[0],
      view = scene.cameras.main,
      game = document.querySelector("#game canvas")!.getBoundingClientRect();
    const [pop] = scene.stickers.pops.values();
    const y = pop.image.y + pop.image.displayHeight / 2 - view.worldView.y;
    return game.top + (y / view.worldView.height) * game.height;
  });
  return (await badge.boundingBox())!.y - bottom;
};
/** Keep them half a second old while a picture is taken, until __letGo(). */
const holdStickers = (page: Page) =>
  page.evaluate(() => {
    const w = window as any,
      scene = w.__battle.scene.getScenes(true)[0];
    const hold = () => {
      for (const pop of scene.stickers.pops.values())
        pop.born = scene.time.now - 500;
    };
    hold();
    const timer = setInterval(hold, 30);
    w.__letGo = () => clearInterval(timer);
  });
/** Every button of the open menu is at least 44 px each way (a sticker's
 * picture is smaller than its button). */
const expectTouchSized = async (grid: Locator) =>
  expect(
    await grid.locator("button").evaluateAll((all) =>
      all
        .map((b) => {
          const { width, height } = b.getBoundingClientRect();
          return { name: b.getAttribute("aria-label"), width, height };
        })
        .filter((b) => b.width < 43.99 || b.height < 43.99),
    ),
    "menu buttons under 44 px",
  ).toEqual([]);
for (const size of SIZES) {
  test(`stickers in a battle at ${label(size)}`, async ({ browser }, info) => {
    const { context, page } = await opened(browser, size, ALL);
    try {
      const errors = await battle(page, size);
      await page.click("#battle-chat");
      const grid = page.locator("#battle-chat-grid");
      await settle(page);
      // The newest pack until you pick.
      await expect(grid.locator(".is-sticker")).toHaveCount(4);
      await expectTouchSized(grid);
      await painted(page, "#battle-chat-grid");
      expect(await layoutProblems(page, { phone: size.phone })).toEqual([]);
      await snap(page, info, `sticker-battle-menu-${label(size)}`);
      await grid.locator(`[data-battle-sticker="${N2}"]`).click();
      await expect(grid).toBeHidden();
      // An older game reads the stand-in; a newer one, the sticker.
      expect(await sent(page)).toEqual([
        { channel: "room", quick: standIn(N2!), sticker: N2 },
      ]);
      // A press anywhere else closes it at once, the joystick's included.
      for (const at of size.phone
        ? [
            [size.width / 2, size.height - 20],
            [80, size.height - 90],
          ]
        : [[size.width / 2, size.height / 2]]) {
        await page.click("#battle-chat");
        await expect(page.locator("#battle-chat")).toHaveAttribute(
          "aria-expanded",
          "true",
        );
        if (size.phone) await page.touchscreen.tap(at[0]!, at[1]!);
        else await page.mouse.click(at[0]!, at[1]!);
        await expect(page.locator("#battle-chat")).toHaveAttribute(
          "aria-expanded",
          "false",
        );
        await expect(grid).toBeHidden();
      }
      // A teammate's and a rival's: over their names and in the feed.
      await page.evaluate(() => {
        const w = window as any;
        const at = (id: string) =>
          w.__snap.players.find((p: any) => p.id === id);
        at("p2").x = at("p3").x + 190;
        at("p2").y = at("p3").y - 60;
        w.__push();
      });
      await said(page, {
        id: 1,
        from: { id: "acct-p3", name: "Rae" },
        fighter: "p3",
        quick: "wave",
        sticker: "c1-hello",
      });
      await said(page, {
        id: 2,
        from: { id: "acct-p2", name: "Kai" },
        fighter: "p2",
        quick: "cool",
        sticker: "c2-royal",
      });
      await page.evaluate(() => {
        for (const li of document.querySelectorAll<HTMLElement>(
          ".battle-chat-feed li",
        ))
          li.style.animation = "none";
      });
      // Drawn in the arena, on the floor and under every fighter, warning
      // and effect (battle/sticker-pops.ts); no bubble of the page's.
      await expect
        .poll(() => overHead(page))
        .toEqual({ shown: 2, under: true });
      await expect(
        page.locator(".battle-nameplate > .chat-bubble"),
      ).toHaveCount(0);
      await holdStickers(page);
      await painted(page, ".battle-chat-feed");
      await snap(page, info, `sticker-battle-${label(size)}`);
      // Each stays 2 s, then is gone.
      await page.evaluate(() => (window as any).__letGo());
      await expect
        .poll(() => overHead(page).then((o) => o.shown), { timeout: 15_000 })
        .toBe(0);
      // "Mute others": a rival's is nowhere, a teammate's still comes.
      await page.click("#battle-chat");
      await grid.locator("[data-battle-mute]").click();
      await page.click("#battle-chat");
      await expect(grid).toBeHidden();
      await page.evaluate(() =>
        document.querySelector(".battle-chat-feed")!.replaceChildren(),
      );
      await said(page, {
        id: 3,
        from: { id: "acct-p2", name: "Kai" },
        fighter: "p2",
        quick: "cool",
        sticker: "c2-royal",
      });
      await said(page, {
        id: 4,
        from: { id: "acct-p3", name: "Rae" },
        fighter: "p3",
        quick: "wave",
        sticker: "c1-hello",
      });
      await expect.poll(() => overHead(page).then((o) => o.shown)).toBe(1);
      await expect(page.locator(".battle-chat-feed li")).toHaveCount(1);
      await expect(page.locator(".battle-chat-feed li")).toContainText("Rae");
      expect(errors).toEqual([]);
    } finally {
      await closeContext(context);
    }
  });

  test(`stickers in the chat drawer and on the Plaza at ${label(size)}`, async ({
    browser,
  }, info) => {
    const { context, page } = await opened(browser, size, ALL);
    try {
      const errors = await openPlaza(page);
      if (size.island) await setInsets(page, ISLAND);
      await listen(page);
      // The wheel: the picks in a row under it, one tap sends.
      await page.click("#pz-emote-btn");
      await settle(page);
      await painted(page, "#pz-wheel-stickers");
      const row = (await page.locator("#pz-wheel-stickers").boundingBox())!;
      expect(row.y + row.height).toBeLessThanOrEqual(size.height);
      for (const id of [
        "pz-dash",
        "pz-jump",
        "pz-emote-btn",
        "pz-treat",
        "pz-album-btn",
      ]) {
        const button = await page.locator(`#${id}`).boundingBox();
        if (!button) continue;
        const clear =
          row.x + row.width <= button.x ||
          button.x + button.width <= row.x ||
          row.y + row.height <= button.y ||
          button.y + button.height <= row.y;
        expect(clear, `the stickers under the wheel, clear of ${id}`).toBe(
          true,
        );
      }
      await snapStill(page, info, `sticker-plaza-wheel-${label(size)}`);
      await page.click(`#pz-wheel-stickers [data-sticker="${N3}"]`);
      expect(await sent(page)).toEqual([
        { channel: "place", quick: standIn(N3!), sticker: N3 },
      ]);
      const mine = () =>
        page.evaluate(() => {
          const { emote, sticker } = (window as any).__plaza.P;
          return [emote, sticker];
        });
      expect(await mine()).toEqual([CHAT_EMOTES[standIn(N3!)], N3]);
      await page.waitForTimeout(400);
      await snapStill(page, info, `sticker-plaza-${label(size)}`);

      // The drawer: the tray sends, or picks the four at hand.
      await page.click("#chat-button");
      await page.click(".chat-chip.is-stickers");
      const tray = page.locator(".chat-stickers");
      await expect(tray).toBeVisible();
      await settle(page);
      await expect(tray.locator("[data-sticker]")).toHaveCount(
        4 * PACKS.length,
      );
      await painted(page, ".chat-stickers");
      expect(await layoutProblems(page, { phone: size.phone })).toEqual([]);
      await tray.locator('[data-sticker="c1-hmph"]').click();
      await painted(page, ".chat-lines");
      await snapStill(page, info, `sticker-tray-${label(size)}`);
      const order = () =>
        tray
          .locator("[data-sticker]")
          .evaluateAll((all) =>
            all.map((b) => (b as HTMLElement).dataset.sticker!),
          );
      // The newest chapter first; picking starts with the ones picked.
      expect((await order())[0]).toBe(N1);
      expect((await order()).at(-1)).toBe("c1-dizzy");
      await tray.locator(".chat-sticker-pick").click();
      await tray.locator('[data-sticker="c1-hmph"]').click();
      await tray.locator(".chat-sticker-pick").click();
      await tray.locator(".chat-sticker-pick").click();
      expect((await order()).slice(0, 4)).toEqual([N2, N3, N4, "c1-hmph"]);
      await expect(
        tray.locator('[aria-pressed="true"][data-sticker]'),
      ).toHaveCount(4);
      await snapStill(page, info, `sticker-pick-${label(size)}`);
      expect(
        await page.evaluate(() =>
          JSON.parse(localStorage.getItem("ea-sticker-picks")!),
        ),
      ).toEqual([N2, N3, N4, "c1-hmph"]);
      expect(errors).toEqual([]);
    } finally {
      await closeContext(context);
    }
  });
}

// Every language here: the calls' widths decide how near Dash the menu ends.
// And bigger touch screens, whose controls grow (input/control-growth.ts).
const LOCALES_667 = ["en", "vi", "es", "zh-Hans", "ja", "ko"] as const;
const RAID_SIZES = [
  ...SIZES.filter((s) => s.phone),
  ...(["zh-Hans", "ja", "ko"] as const).map((lang) => ({
    ...SIZES[0],
    lang,
  })),
  { ...SIZES[2], width: 841, height: 701 },
  { ...SIZES[2], width: 1210, height: 834 },
];
/** A raid's battle against `boss`, with its quick chat open. */
async function openRaidMenu(page: Page, boss = "grumblecrag") {
  await page.evaluate((boss) => {
    const w = window as any;
    w.__room("raid", { boss });
    w.__snap.raid.partySize = 2;
  }, boss);
  await allowBrowse(page);
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await page.click("#battle-chat");
}
/** What the open menu lies over, or comes too near, by its classes. */
const underMenu = (page: Page) =>
  page.evaluate(() => {
    const g = document
      .getElementById("battle-chat-grid")!
      .getBoundingClientRect();
    return [
      ".joystick",
      ".raid-boss-health",
      ".raid-boss-heading",
      ".touch-pad button",
    ]
      .flatMap((s) => [...document.querySelectorAll(s)])
      .filter((e) => {
        const r = e.getBoundingClientRect();
        // The skills' buttons keep 8 px more.
        const off = e.matches(".touch-pad button") ? 8 : 0;
        return (
          r.width &&
          g.left < r.right + off &&
          r.left < g.right + off &&
          g.top < r.bottom + off &&
          r.top < g.bottom + off
        );
      })
      .map((e) => e.className.toString());
  });

for (const size of RAID_SIZES)
  test(`stickers in a raid's quick chat at ${label(size)}`, async ({
    browser,
  }, info) => {
    const { context, page } = await opened(browser, size, ALL);
    try {
      await exposeBattleGame(page, "__battle");
      const errors = await openHub(page);
      if (size.island) await setInsets(page, ISLAND);
      await openRaidMenu(page);
      const grid = page.locator("#battle-chat-grid");
      await settle(page);
      await expect(grid.locator(".is-sticker")).toHaveCount(4);
      await expect(grid.locator("[data-battle-ping]")).toHaveCount(3);
      await expectTouchSized(grid);
      await painted(page, "#battle-chat-grid");
      expect(await layoutProblems(page, { phone: size.phone })).toEqual([]);
      await snap(page, info, `sticker-raid-menu-${label(size)}`);
      expect(
        await underMenu(page),
        "what the open menu covers or crowds",
      ).toEqual([]);
      // A teammate's, over their head: on the arena's floor, under the rest.
      await grid.locator(`[data-battle-sticker="${N2}"]`).click();
      await expect(grid).toBeHidden();
      await said(page, {
        id: 1,
        from: { id: "acct-p2", name: "Kai" },
        fighter: "p2",
        quick: "wave",
        sticker: "c1-hello",
      });
      await expect
        .poll(() => overHead(page))
        .toEqual({ shown: 1, under: true });
      await holdStickers(page);
      await snap(page, info, `sticker-raid-${label(size)}`);
      // Their signal comes up on the same name: the sticker stands over it.
      await page.evaluate(() => {
        const w = window as any,
          s = w.__snap;
        s.raid.pings = [
          { id: 9000, playerId: "p2", kind: "stack", until: s.time + 600 },
        ];
        w.__push();
      });
      const badge = page.locator('.raid-ping[data-raider="p2"]');
      await expect(badge).toHaveCSS("opacity", "1");
      await expect
        .poll(() => gapOver(page, badge), { message: "px over the signal" })
        .toBeGreaterThanOrEqual(0);
      await snap(page, info, `sticker-raid-signal-${label(size)}`);
      expect(errors).toEqual([]);
    } finally {
      await closeContext(context);
    }
  });
// Inkpurr's own call ("That's the real one") is the longest of the bosses'.
for (const lang of LOCALES_667)
  test(`Inkpurr's longer calls stay off Dash in ${lang}`, async ({
    browser,
  }, info) => {
    const size = { ...SIZES[0], lang };
    const { context, page } = await opened(browser, size, ALL);
    try {
      const errors = await openHub(page);
      await openRaidMenu(page, "gloomshade");
      await settle(page);
      const grid = page.locator("#battle-chat-grid");
      await expect(grid.locator(".is-sticker")).toHaveCount(4);
      await expectTouchSized(grid);
      expect(await underMenu(page)).toEqual([]);
      expect(await layoutProblems(page, { phone: size.phone })).toEqual([]);
      await snap(page, info, `sticker-raid-inkpurr-${lang}`);
      expect(errors).toEqual([]);
    } finally {
      await closeContext(context);
    }
  });

for (const size of [SIZES[1], SIZES[3], SIZES[4]])
  test(`the pack in chapter 1's first chest at ${label(size)}`, async ({
    browser,
  }, info) => {
    const { context, page } = await opened(browser, size, []);
    try {
      // (One not read yet opens by itself, over a chest tapped late.)
      await comicsRead(page);
      await page.addInitScript(
        (state) => {
          (window as any).__story = state;
        },
        buildStoryState(
          {
            stages: [
              {
                id: "c1-t1",
                stars: 7,
                bestSeconds: 61,
                clears: 2,
                encore: false,
              },
            ],
            claims: ["stage:c1-t1"],
          },
          [{ chapter: "c1", released: true }],
          STORY_CONTENT,
          STORY_CHAPTERS,
        ),
      );
      const errors = await openHub(page);
      if (size.island) await setInsets(page, ISLAND);
      await openPlayModes(page);
      await page.locator('.play-modes [data-play="story"]').click();
      await page.click("[data-wm-trail]");
      await expect(page.locator(".wt-view[data-settled]")).toHaveCount(1, {
        timeout: 15_000,
      });
      await page
        .locator('.wt-chest[data-wm-chest="6"]')
        .evaluate((e) => (e as HTMLElement).click());
      const prize = page.locator(
        '.wm-card.is-chest [data-wm-item="stickers-c1"]',
      );
      await expect(prize).toBeVisible();
      await settle(page);
      await painted(page, '.wm-card.is-chest [data-wm-item="stickers-c1"]');
      expect(await layoutProblems(page, { phone: size.phone })).toEqual([]);
      await snapStill(page, info, `sticker-chest-${label(size)}`);
      await prize.click();
      await settle(page);
      await snapStill(page, info, `sticker-preview-${label(size)}`);
      expect(errors).toEqual([]);
    } finally {
      await closeContext(context);
    }
  });

for (const lang of ["vi", "es", "zh-Hans", "ja", "ko"] as const)
  test(`every pack's name reads whole on a small phone in ${lang}`, async ({
    browser,
  }, info) => {
    const { context, page } = await opened(browser, { ...SIZES[0], lang }, []);
    try {
      const errors = await openHub(page);
      for (const item of [...ALL, "stickers-finale"]) {
        await page.evaluate(async (item) => {
          // @ts-expect-error served by the visual harness
          const packs = await import("/sticker-packs.ts");
          // (The finale's says its name only to who finished it.)
          packs.finishFinale();
          packs.openPack(item);
        }, item);
        const preview = page.locator("[data-item-preview]:last-of-type");
        const name = preview.locator(".ip-name");
        await settle(page);
        await painted(page, "[data-item-preview]");
        await expectMarksWhole(page, `${item}-${lang}`);
        expect(await layoutProblems(page, { phone: true })).toEqual([]);
        const fit = await name.evaluate((e) => {
          const words = document.createRange();
          words.selectNodeContents(e);
          const lines = new Set(
            Array.from(words.getClientRects(), (r) => Math.round(r.top)),
          );
          return { cut: e.scrollWidth - e.clientWidth, lines: lines.size };
        });
        expect(fit.cut, `${item}: px of its name cut`).toBeLessThanOrEqual(0);
        expect(fit.lines, `${item}: lines of its name`).toBeLessThanOrEqual(2);
        await snap(page, info, `sticker-pack-${item}-${lang}`);
        await page.locator("[data-ip-close]").last().click();
        await expect(page.locator("[data-item-preview]")).toHaveCount(0);
      }
      expect(errors).toEqual([]);
    } finally {
      await closeContext(context);
    }
  });

test("without a pack, quick chat and the wheel are as they were", async ({
  browser,
}) => {
  const size = SIZES[0];
  const { context, page } = await opened(browser, size, []);
  try {
    const errors = await openPlaza(page);
    await page.click("#pz-emote-btn");
    await expect(page.locator("#pz-wheel")).toBeVisible();
    await expect(page.locator("#pz-wheel-stickers")).toBeHidden();
    await page.click("#chat-button");
    await expect(page.locator(".chat-quick")).toBeVisible();
    await expect(page.locator(".chat-chip.is-stickers")).toBeHidden();
    await expect(page.locator(".chat-stickers")).toBeHidden();
    // Someone else's sticker still shows; one this build doesn't know shows
    // its stand-in, never a gap.
    for (const [id, sticker] of [
      [91, "c1-nap"],
      [92, "c99-unknown"],
    ])
      await said(page, {
        id,
        channel: "place",
        from: { id: "acct-x", name: "Kai" },
        quick: "laugh",
        sticker,
      });
    await expect(page.locator('[data-line="91"] .sticker')).toBeVisible();
    await expect(page.locator('[data-line="92"]')).toContainText("😂");
    expect(errors).toEqual([]);
  } finally {
    await closeContext(context);
  }
});
