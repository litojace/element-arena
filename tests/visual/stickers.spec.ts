import {
  expect,
  test,
  type Browser,
  type Locator,
  type Page,
} from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import {
  allowBrowse,
  createRoom,
  exposeBattleGame,
  openHub,
  openPlaza,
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
type Size = Omit<(typeof SIZES)[number], "lang"> & { lang: Locale };
const label = (s: Size) =>
  `${s.width}x${s.height}${s.island ? "-island" : ""}-${s.lang}`;
const ALL = ["stickers-c1", "stickers-c2", "stickers-c3", "stickers-c4"];

async function opened(browser: Browser, size: Size, owned: string[]) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: size.phone,
    hasTouch: size.phone,
    deviceScaleFactor: process.env.VISUAL_SHOTS ? 2 : 1,
  });
  const page = await context.newPage();
  await skipTour(page);
  await page.addInitScript(
    ({ owned, lang }) => {
      (window as any).__economyPatch = { owned };
      localStorage.setItem("ea-locale", lang);
    },
    { owned, lang: size.lang },
  );
  return { context, page };
}
/** Every sent chat line, as the page put it on the wire. */
const listen = (page: Page) =>
  page.evaluate(() => {
    const w = window as any;
    w.__sent = [];
    const before = w.__emit;
    w.__emit = (ev: string, data: unknown) => {
      if (ev === "chat-send") w.__sent.push(data);
      before?.(ev, data);
    };
  });
const sent = (page: Page) => page.evaluate(() => (window as any).__sent);
async function battle(page: Page, size: Size) {
  await exposeBattleGame(page, "__battle");
  const errors = await openHub(page);
  if (size.island) await setInsets(page, ISLAND);
  await page.evaluate(() =>
    (window as any).__room("pvp", { mode: "teams", phase: "playing" }),
  );
  await allowBrowse(page);
  await listen(page);
  await openPlayPanel(page);
  await pickRoomMode(page, "teams");
  await createRoom(page);
  await pushUntilBattle(page);
  return errors;
}
const said = (page: Page, line: Record<string, unknown>) =>
  page.evaluate(
    (line) =>
      (window as any).__sock.fire("chat", {
        at: Date.now(),
        channel: "room",
        ...line,
      }),
    line,
  );
/** The stickers over heads in the arena, and whether all else but the floor's
 * own pictures (under -8: Cragmuff's pillars leave shadows and rubble at -9)
 * is drawn over them. */
const overHead = (page: Page) =>
  page.evaluate(() => {
    const scene = (window as any).__battle.scene.getScenes(true)[0];
    const all = scene.children.list as any[];
    const isSticker = (o: any) => o.texture?.key.startsWith("sticker:");
    const stickers = all.filter((o) => isSticker(o) && o.visible && o.alpha);
    const top = Math.max(...stickers.map((o) => o.depth));
    return {
      shown: stickers.length,
      under: all.every((o) => isSticker(o) || o.depth < -8 || o.depth > top),
    };
  });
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
/** Whether every sticker shown in `selector` has its picture. */
const painted = (page: Page, selector: string) =>
  expect
    .poll(() =>
      page
        .locator(`${selector} img.sticker`)
        .evaluateAll(
          (all) =>
            all.length > 0 &&
            (all as HTMLImageElement[]).every(
              (i) => i.complete && i.naturalWidth > 0,
            ),
        ),
    )
    .toBe(true);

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
      await grid.locator('[data-battle-sticker="c4-mochi"]').click();
      await expect(grid).toBeHidden();
      // An older game reads the heart; a newer one, the sticker.
      expect(await sent(page)).toEqual([
        { channel: "room", quick: "heart", sticker: "c4-mochi" },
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
      await context.close();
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
      await snap(page, info, `sticker-plaza-wheel-${label(size)}`);
      await page.click('#pz-wheel-stickers [data-sticker="c4-surprise"]');
      expect(await sent(page)).toEqual([
        { channel: "place", quick: "laugh", sticker: "c4-surprise" },
      ]);
      const mine = () =>
        page.evaluate(() => {
          const { emote, sticker } = (window as any).__plaza.P;
          return [emote, sticker];
        });
      expect(await mine()).toEqual(["😂", "c4-surprise"]);
      await page.waitForTimeout(400);
      await snap(page, info, `sticker-plaza-${label(size)}`);

      // The drawer: the tray sends, or picks the four at hand.
      await page.click("#chat-button");
      await page.click(".chat-chip.is-stickers");
      const tray = page.locator(".chat-stickers");
      await expect(tray).toBeVisible();
      await settle(page);
      await expect(tray.locator("[data-sticker]")).toHaveCount(16);
      await painted(page, ".chat-stickers");
      expect(await layoutProblems(page, { phone: size.phone })).toEqual([]);
      await tray.locator('[data-sticker="c1-hmph"]').click();
      await painted(page, ".chat-lines");
      await snap(page, info, `sticker-tray-${label(size)}`);
      const order = () =>
        tray
          .locator("[data-sticker]")
          .evaluateAll((all) =>
            all.map((b) => (b as HTMLElement).dataset.sticker!),
          );
      // The newest chapter first; picking starts with the ones picked.
      expect((await order())[0]).toBe("c4-yawn");
      expect((await order()).at(-1)).toBe("c1-dizzy");
      await tray.locator(".chat-sticker-pick").click();
      await tray.locator('[data-sticker="c1-hmph"]').click();
      await tray.locator(".chat-sticker-pick").click();
      await tray.locator(".chat-sticker-pick").click();
      expect((await order()).slice(0, 4)).toEqual([
        "c4-mochi",
        "c4-surprise",
        "c4-help",
        "c1-hmph",
      ]);
      await expect(
        tray.locator('[aria-pressed="true"][data-sticker]'),
      ).toHaveCount(4);
      await snap(page, info, `sticker-pick-${label(size)}`);
      expect(
        await page.evaluate(() =>
          JSON.parse(localStorage.getItem("ea-sticker-picks")!),
        ),
      ).toEqual(["c4-mochi", "c4-surprise", "c4-help", "c1-hmph"]);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

// Every language here: the calls' widths decide how near Dash the menu ends.
// And bigger touch screens, whose controls grow (input/control-growth.ts).
const RAID_SIZES = [
  ...SIZES.filter((s) => s.phone),
  ...(["zh-Hans", "ja", "ko"] as const).map((lang) => ({
    ...SIZES[0],
    lang,
  })),
  { ...SIZES[2], width: 841, height: 701 },
  { ...SIZES[2], width: 1210, height: 834 },
];
for (const size of RAID_SIZES)
  test(`stickers in a raid's quick chat at ${label(size)}`, async ({
    browser,
  }, info) => {
    const { context, page } = await opened(browser, size, ALL);
    try {
      await exposeBattleGame(page, "__battle");
      const errors = await openHub(page);
      if (size.island) await setInsets(page, ISLAND);
      await page.evaluate(() => {
        const w = window as any;
        w.__room("raid");
        w.__snap.raid.partySize = 2;
      });
      await allowBrowse(page);
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      await page.click("#battle-chat");
      const grid = page.locator("#battle-chat-grid");
      await settle(page);
      await expect(grid.locator(".is-sticker")).toHaveCount(4);
      await expect(grid.locator("[data-battle-ping]")).toHaveCount(3);
      await expectTouchSized(grid);
      await painted(page, "#battle-chat-grid");
      expect(await layoutProblems(page, { phone: size.phone })).toEqual([]);
      await snap(page, info, `sticker-raid-menu-${label(size)}`);
      const over = await page.evaluate(() => {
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
      expect(over, "what the open menu covers or crowds").toEqual([]);
      // A teammate's, over their head: on the arena's floor, under the rest.
      await grid.locator('[data-battle-sticker="c4-mochi"]').click();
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
      await context.close();
    }
  });

for (const size of [SIZES[1], SIZES[3], SIZES[4]])
  test(`the pack in chapter 1's first chest at ${label(size)}`, async ({
    browser,
  }, info) => {
    const { context, page } = await opened(browser, size, []);
    try {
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
      await snap(page, info, `sticker-chest-${label(size)}`);
      await prize.click();
      await settle(page);
      await snap(page, info, `sticker-preview-${label(size)}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

for (const lang of ["vi", "es", "zh-Hans", "ja", "ko"] as const)
  test(`every pack's name reads whole on a small phone in ${lang}`, async ({
    browser,
  }, info) => {
    const { context, page } = await opened(browser, { ...SIZES[0], lang }, []);
    try {
      const errors = await openHub(page);
      for (const item of ALL) {
        await page.evaluate(async (item) => {
          // @ts-expect-error served by the visual harness
          const { openPack } = await import("/sticker-packs.ts");
          openPack(item);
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
      await context.close();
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
    await expect(page.locator('[data-line="91"] img.sticker')).toBeVisible();
    await expect(page.locator('[data-line="92"]')).toContainText("😂");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
