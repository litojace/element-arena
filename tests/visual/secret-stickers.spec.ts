import { expect, test, type Browser, type Page } from "@playwright/test";
import { STICKER_PACKS } from "../../packages/shared/src/stickers";
import type { StoryState } from "../../packages/shared/src/story/progress";
import { allowBrowse, openHub, openPlaza, settle, snap } from "./helpers";
import {
  battle,
  listen,
  opened,
  overHead,
  painted,
  said,
  type StickerScreen,
} from "./sticker-page";
import { shopServer } from "./shop-server";
import { layoutProblems } from "./ui-measure";

// The finale's stickers show Fawnfare, so whoever hasn't finished the
// finale never sees them (docs/story-stickers.md, "A pack that keeps a
// secret"): by the VIEWER's own clear, whoever sends one and whoever owns
// the pack. Each place, for a viewer who hasn't, one the game knows nothing
// of (offline, a guest) and one who has.
const SIZE: StickerScreen = {
  width: 667,
  height: 375,
  phone: true,
  island: false,
  lang: "en",
};
const PACKS = ["stickers-c1", "stickers-finale"];
const VIEWERS = ["unknown", "not finished", "finished"] as const;
type Viewer = (typeof VIEWERS)[number];

/** The story state the server sends this viewer; none while unknown. */
const storyOf = (viewer: Viewer): StoryState | null =>
  viewer === "unknown"
    ? null
    : {
        content: 1,
        chapters: [
          {
            id: "finale",
            open: true,
            done: viewer === "finished",
            // The five of its first chest: won before its end.
            stars: 5,
            stages: [],
            chests: [{ stars: 5, claimed: true }],
          },
        ],
        needsUpdate: [],
        upcoming: [],
      };

async function openedBy(browser: Browser, viewer: Viewer) {
  const at = await opened(browser, SIZE, PACKS);
  await shopServer(at.page, { owned: PACKS, fresh: ["stickers-finale"] });
  await at.page.addInitScript((story) => {
    (window as any).__story = story;
  }, storyOf(viewer));
  return at;
}
/** The story was asked for, and its answer has had time to arrive. */
const storyKnown = async (page: Page) => {
  await expect
    .poll(() => page.evaluate(() => (window as any).__storyAsks?.length ?? 0))
    .toBeGreaterThan(0);
  await page.waitForTimeout(100);
};
/** What tells of a secret pack: who is on it, its item and name, and each
 *  sticker's id, which its picture's file is named by. ("Finale" alone is only
 *  the stop it is won at: everybody's map names it and shows its place.) */
const TELLTALE = new RegExp(
  [
    "Fawnfare",
    ...STICKER_PACKS.filter((pack) => pack.secret).flatMap((pack) => [
      pack.item,
      pack.name.replace(/ stickers$/, ""),
      ...pack.stickers.map((sticker) => sticker.id),
    ]),
  ].join("|"),
  "i",
);
/** Whether the page holds anything of the pack: a picture, a name, an id. */
const holdsIt = async (page: Page) =>
  TELLTALE.test(await page.evaluate(() => document.body.innerHTML));

for (const viewer of VIEWERS) {
  const sees = viewer === "finished";

  test(`a battle, for a viewer who is ${viewer}`, async ({ browser }, info) => {
    const { context, page } = await openedBy(browser, viewer);
    try {
      const errors = await battle(page, SIZE);
      await storyKnown(page);
      await page.click("#battle-chat");
      await settle(page);
      await painted(page, "#battle-chat-grid");
      // Their own: the newest pack they may see.
      await expect(
        page.locator("#battle-chat-grid [data-battle-sticker]").first(),
      ).toHaveAttribute(
        "data-battle-sticker",
        sees ? "finale-note" : "c1-hmph",
      );
      await snap(page, info, `secret-menu-${viewer}`);
      await page.click("#battle-chat");
      await said(page, {
        id: 1,
        from: { id: "acct-p3", name: "Rae" },
        fighter: "p3",
        quick: "heart",
        sticker: "finale-hug",
      });
      const line = page.locator(".battle-chat-feed li");
      await line.evaluate((li) => (li.style.animation = "none"));
      const bubble = page.locator(".battle-nameplate > .chat-bubble");
      if (sees) {
        await expect
          .poll(() => overHead(page))
          .toEqual({ shown: 1, under: true });
        await expect(line.locator(".sticker")).toHaveCount(1);
        await expect(bubble).toHaveCount(0);
      } else {
        // The heart an older game shows, in the feed and over their head
        // (held as at 1 s: snap() jumps an animation to its end, faded).
        await bubble.evaluate((e) => {
          for (const a of e.getAnimations()) {
            a.currentTime = 1000;
            a.commitStyles();
            a.cancel();
          }
        });
        await expect(line).toContainText("❤️");
        await expect(line.locator("img")).toHaveCount(0);
        await expect(bubble).toHaveText("❤️");
        expect((await overHead(page)).shown).toBe(0);
      }
      await snap(page, info, `secret-battle-${viewer}`);
      expect(await holdsIt(page)).toBe(sees);
      expect(
        await page.evaluate(() =>
          (window as any).__battle.scene
            .getScenes(true)[0]
            .textures.getTextureKeys()
            .some((key: string) => key.includes("finale")),
        ),
        "a texture made of one",
      ).toBe(sees);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

  test(`the chat and the Plaza, for a viewer who is ${viewer}`, async ({
    browser,
  }, info) => {
    const { context, page } = await openedBy(browser, viewer);
    try {
      const errors = await openPlaza(page);
      await listen(page);
      await storyKnown(page);
      await page.click("#pz-emote-btn");
      await settle(page);
      await expect(
        page.locator("#pz-wheel-stickers [data-sticker]").first(),
      ).toHaveAttribute("data-sticker", sees ? "finale-note" : "c1-hmph");
      await page.click("#pz-emote-btn");
      await page.click("#chat-button");
      await page.click(".chat-chip.is-stickers");
      await settle(page);
      await expect(page.locator(".chat-stickers [data-sticker]")).toHaveCount(
        sees ? 8 : 4,
      );
      await said(page, {
        id: 91,
        channel: "place",
        from: { id: "acct-x", name: "Kai" },
        quick: "fire",
        sticker: "finale-bump",
      });
      const line = page.locator('[data-line="91"]');
      await expect(line).toBeVisible();
      await expect(line.locator(".sticker")).toHaveCount(sees ? 1 : 0);
      if (!sees) await expect(line).toContainText("🔥");
      await snap(page, info, `secret-chat-${viewer}`);
      expect(await holdsIt(page)).toBe(sees);
      // Finished while the chat is open: the line and the tray show it now.
      if (viewer === "not finished") {
        await page.evaluate(async () => {
          // @ts-expect-error served by the visual harness
          (await import("/sticker-packs.ts")).finishFinale();
        });
        await expect(line.locator(".sticker")).toHaveCount(1);
        const tray = page.locator(".chat-stickers");
        await expect(tray.locator("[data-sticker]")).toHaveCount(8);
        // The pack they already own shows as new; the one they knew doesn't.
        const marked = tray.locator("[data-sticker]:has(.is-new)");
        const ids = () =>
          marked.evaluateAll((all) =>
            all.map((b) => (b as HTMLElement).dataset.sticker),
          );
        expect(await ids()).toEqual([
          "finale-note",
          "finale-hug",
          "finale-hic",
          "finale-bump",
        ]);
        await settle(page);
        expect(await layoutProblems(page, { phone: true })).toEqual([]);
        await snap(page, info, "secret-new-in-tray");
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

  test(`a friend's kept messages, for a viewer who is ${viewer}`, async ({
    browser,
  }) => {
    const { context, page } = await openedBy(browser, viewer);
    try {
      await openHub(page);
      await allowBrowse(page);
      await storyKnown(page);
      await page.evaluate(() => {
        const w = window as any;
        const before = w.__reply;
        const pal = { id: "acct-pal", name: "Pal" };
        w.__reply = (ev: string, data: any) => {
          if (ev === "chat-friends")
            return {
              ok: true,
              friends: [{ ...pal, online: true, unread: 0 }],
            };
          if (ev === "chat-history")
            return {
              ok: true,
              lines: [
                {
                  id: -1,
                  channel: "friend",
                  from: pal,
                  to: "acct-me",
                  at: 1000,
                  quick: "laugh",
                  sticker: "finale-hic",
                },
              ],
            };
          return before?.(ev, data);
        };
      });
      await page.click("#chat-button");
      await page.locator('[data-chat-friend="acct-pal"]').click();
      const line = page.locator("#chat-drawer .chat-line");
      await expect(line).toHaveCount(1);
      await expect(line.locator(".sticker")).toHaveCount(sees ? 1 : 0);
      if (!sees) await expect(line).toContainText("😂");
      expect(await holdsIt(page)).toBe(sees);
    } finally {
      await context.close();
    }
  });

  test(`the pack as a prize, for a viewer who is ${viewer}`, async ({
    browser,
  }, info) => {
    const { context, page } = await openedBy(browser, viewer);
    try {
      await openHub(page);
      await storyKnown(page);
      await page.evaluate(async () => {
        // @ts-expect-error served by the visual harness
        (await import("/sticker-packs.ts")).openPack("stickers-finale");
      });
      const preview = page.locator("[data-item-preview]");
      await settle(page);
      await expect(preview.locator(".ip-name")).toHaveText(
        sees ? "High Note stickers" : "A secret",
      );
      await expect(preview.locator("img.sticker")).toHaveCount(sees ? 4 : 0);
      await expect(preview).toContainText(
        sees ? "Stickers" : "Finish the story",
      );
      if (!sees) await expect(preview).not.toContainText(/sticker/i);
      expect(await layoutProblems(page, { phone: true })).toEqual([]);
      await snap(page, info, `secret-prize-${viewer}`);
      expect(await holdsIt(page)).toBe(sees);
    } finally {
      await context.close();
    }
  });
}

test("a pack is new until one of its stickers is tapped", async ({
  browser,
}, info) => {
  const { context, page } = await openedBy(browser, "not finished");
  try {
    await openPlaza(page);
    await storyKnown(page);
    await page.click("#chat-button");
    const chip = page.locator(".chat-chip.is-stickers");
    const mark = chip.locator(".is-new");
    // One they own but may not see yet: nothing tells of it.
    await expect(chip).toHaveAccessibleName("Stickers");
    await expect(mark).toHaveCount(0);
    await page.evaluate(async () => {
      // @ts-expect-error served by the visual harness
      (await import("/sticker-packs.ts")).finishFinale();
    });
    await expect(mark).toHaveCount(1);
    await expect(chip).toHaveAccessibleName("Stickers (new)");
    await settle(page);
    expect(await layoutProblems(page, { phone: true })).toEqual([]);
    await snap(page, info, "secret-new-on-chip");
    await chip.click();
    const marked = page.locator(".chat-stickers .is-new:not(.is-gone)");
    // Opening the tray is no look at the pack.
    await expect(marked).toHaveCount(4);
    await chip.click();
    await chip.click();
    await expect(marked).toHaveCount(4);
    await page.click('[data-sticker="finale-hug"]');
    await expect(marked).toHaveCount(0);
    await expect(chip).toHaveAccessibleName("Stickers");
    await expect
      .poll(() =>
        page.evaluate(() =>
          (window as any).__shop.calls.filter(
            ([kind]: string[]) => kind === "seen",
          ),
        ),
      )
      .toEqual([["seen", ["stickers-finale"]]]);
  } finally {
    await context.close();
  }
});
