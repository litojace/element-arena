import { expect, test, type Page } from "@playwright/test";
import {
  box,
  inside,
  openLobby,
  snap,
  openRaidHall,
  settle as settleMotion,
} from "./helpers";
import { bossFraming } from "./raid-frames";
import { clippedFrames } from "./ui-checks";
import { RAID_REWARDS, raidPerksOf } from "../../packages/shared/src/raid";
import { ISLAND, inkOffset, layoutProblems, setInsets } from "./ui-measure";

// UI remodel step 5 (docs/ui-remodel/PLAN.md): the boss list and a boss's
// page, a panel inside the Lobby. Measured at the four review sizes with the
// shared layout rules (ui-measure.ts); labels are checked for centring on
// the pixels.
const SIZES = [
  // A tall desktop window (the owner's, 4 Nov): the whole boss picture and
  // a filled Party tab.
  { name: "1720x1392", width: 1720, height: 1392, phone: false },
  { name: "1440x900", width: 1440, height: 900, phone: false },
  { name: "1280x720", width: 1280, height: 720, phone: false },
  { name: "844x390", width: 844, height: 390, phone: true },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    island: true,
  },
];
const ME = "11111111-1111-4111-8111-111111111111";
const PAL = "33333333-3333-4333-8333-333333333333";
const iso = (minAgo: number) =>
  new Date(Date.now() - minAgo * 60000).toISOString();
export const RAIDS = {
  clears: 4,
  highestPeril: 3,
  totalClears: 4,
  bosses: {
    grumblecrag: { clears: 3, highestPeril: 3 },
    emberwing: { clears: 1, highestPeril: 3 },
  },
  titles: ["Cragbreaker"],
  cosmetics: ["mountainborn"],
  earned: ["cragbreaker", "mountainborn"],
  loadout: {},
};
export const FRIENDS = {
  code: "a1b2c3d4",
  friends: [
    {
      id: "f1",
      name: "Kai",
      online: true,
      activity: "lobby",
      fighter: "cindrake",
      lastOnline: iso(0),
    },
    {
      id: "f2",
      name: "Mina",
      online: true,
      activity: "match",
      room: "ROOM42",
      fighter: "lumoth",
      lastOnline: iso(0),
    },
    {
      id: "f3",
      name: "Rae",
      online: true,
      activity: "town",
      fighter: "tidefin",
      lastOnline: iso(0),
    },
    {
      id: "f4",
      name: "Juniper",
      online: false,
      fighter: "terradon",
      lastOnline: iso(95),
    },
  ],
  incoming: [],
  outgoing: [],
};
export async function withRaids(page: Page, raids: unknown = RAIDS) {
  await page.addInitScript(
    ({ raids, friends }) => {
      const w = window as any;
      w.__raids = raids;
      w.__friends = friends;
    },
    { raids, friends: FRIENDS },
  );
}
/** Wait for the boss art and the fighters' portraits to be drawn. */
async function settle(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      Array.from(
        document.querySelectorAll<HTMLImageElement>(".rh-room img"),
      ).map((i) => i.decode().catch(() => {})),
    );
  });
  await page.waitForTimeout(400);
}
async function centred(
  page: Page,
  selector: string,
  label: string,
  o: { across?: boolean } = {},
) {
  const target = page.locator(selector).first();
  const ink = await inkOffset(page, target);
  // Measured within the borders: a tab's 3 px underline (its bottom border)
  // is not part of the space its label is centred in. Its label sits midway
  // between the top and the underline, and against the whole box it read
  // 1-1.5 px high (1.5 with CI's fonts). Even borders change nothing.
  ink.dy += await target.evaluate((e) => {
    const cs = getComputedStyle(e);
    return (
      (parseFloat(cs.borderBottomWidth) - parseFloat(cs.borderTopWidth)) / 2
    );
  });
  expect(
    Math.abs(ink.dx),
    `${label}: ink ${ink.dx},${ink.dy} px off centre`,
  ).toBeLessThanOrEqual(1);
  if (o.across) return;
  expect(
    Math.abs(ink.dy),
    `${label}: ink ${ink.dx},${ink.dy} px off centre`,
  ).toBeLessThanOrEqual(1);
}

for (const size of SIZES)
  test(`the boss list and a boss page at ${size.name}`, async ({
    browser,
  }, info) => {
    test.setTimeout(150_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await withRaids(page);
      const errors = await openLobby(page);
      const inset = size.island ? ISLAND : undefined;
      if (inset) await setInsets(page, inset);
      await openRaidHall(page);
      const room = page.locator(".rh-room");
      await expect(room).toHaveAttribute("data-raid-mode", "hall");
      // Seven bosses, without an extra practice card; the records came from the server.
      await expect(room.locator("[data-raid-card]")).toHaveCount(7);
      await expect(room.locator("[data-raid-practice-card]")).toHaveCount(0);
      await expect(
        room.locator('[data-raid-card="grumblecrag"] .ui-tag'),
      ).toHaveText("3 clears");
      await expect(
        room.locator('[data-raid-card="tidewyrm"] .ui-tag'),
      ).toHaveText("New");
      await settle(page);
      // A screen of its own (raid-screen.css): the red Back in its
      // top-left corner, a finger big, inside the safe area.
      // (A desktop centres the page at 1440 px at most: the corner is the
      // page's.)
      const exit = await box(page, ".rh-room .rs-back");
      const exitPage = await box(page, ".rh-room");
      expect([exit.width, exit.height]).toEqual([44, 44]);
      expect(Math.abs(exit.x - exitPage.x)).toBeLessThanOrEqual(0.5);
      expect(exitPage.x).toBeGreaterThanOrEqual((inset?.left ?? 0) + 11.5);
      expect(exit.y - exitPage.y).toBeLessThanOrEqual(8);
      expect(exitPage.y).toBeLessThanOrEqual(10.5);
      expect(await layoutProblems(page, { inset, phone: size.phone })).toEqual(
        [],
      );
      await centred(
        page,
        '[data-raid-card="grumblecrag"] .ui-tag',
        "clears tag",
      );
      await centred(
        page,
        '.rs-switch .ui-chip[aria-pressed="true"]',
        "All chip",
      );
      // A boss's name sits on an ink fade with a hard ink edge, not on navy
      // with a soft glow (themes/poster/raid-list-cards.css).
      expect(
        await page
          .locator('[data-raid-card="grumblecrag"]')
          .evaluate((card) => ({
            fade: getComputedStyle(card, "::after").backgroundImage,
            edge: getComputedStyle(card.querySelector(".rh-card-name")!)
              .textShadow,
          })),
      ).toMatchObject({
        fade: expect.stringContaining("rgba(13, 13, 15, 0.95)"),
        edge: expect.stringMatching(/^rgb\(13, 13, 15\) 1px 0px 0px/),
      });
      await snap(page, info, `raid-hall-${size.name}`);
      // Desktop keeps two rows; phones have one swipeable row, fully
      // contained vertically instead of clipping a second row below it.
      const cards = await room
        .locator(".rh-grid > .rh-card")
        .evaluateAll((els) =>
          els.map((e) => {
            const r = e.getBoundingClientRect();
            return {
              x: Math.round(r.left),
              w: r.width,
              h: r.height,
              b: r.bottom,
              t: r.top,
            };
          }),
        );
      // Seven bosses and the Spire (the last tile).
      expect(cards).toHaveLength(8);
      expect(new Set(cards.map((c) => c.x)).size).toBe(size.phone ? 8 : 4);
      if (size.phone) {
        const gallery = await box(page, ".rh-grid");
        expect(new Set(cards.map((c) => Math.round(c.t))).size).toBe(1);
        for (const c of cards) {
          expect(c.t).toBeGreaterThanOrEqual(gallery.y - 1);
          expect(c.b).toBeLessThanOrEqual(gallery.y + gallery.height + 1);
        }
        const body = await box(page, ".rh-hall-body");
        expect(gallery.height / body.height).toBeGreaterThan(0.85);
      }
      for (const c of cards) {
        expect(Math.abs(c.w - cards[0].w)).toBeLessThan(1);
        expect(Math.abs(c.h - cards[0].h)).toBeLessThan(1);
        expect(c.h).toBeGreaterThan(c.w * 1.1);
      }
      if (size.height > 1000) {
        const body = await box(page, ".rh-hall-body");
        expect(Math.max(...cards.map((c) => c.b))).toBeLessThanOrEqual(
          body.y + body.height + 1,
        );
      }
      // The lower cards, in sight, pass too.
      await room
        .locator(".rh-body")
        .evaluate((e) => e.scrollTo({ top: e.scrollHeight }));
      expect(await layoutProblems(page, { inset, phone: size.phone })).toEqual(
        [],
      );

      // Filters: Not cleared, then three stars.
      await room.locator('[data-ui-raid-filter="open"]').click();
      await expect(room.locator("[data-raid-card]")).toHaveCount(5);
      await room.locator('[data-ui-raid-filter="3"]').click();
      await expect(room.locator("[data-raid-card]")).toHaveCount(3);
      await room.locator('[data-ui-raid-filter="all"]').click();

      // A boss page: the art on the stage, then Solo's rules (it opened
      // from PLAY's Solo tab); no invite list (6 Dec 2026: friends are
      // invited from PLAY's Party tab).
      await room.locator('[data-raid-card="grumblecrag"]').click();
      await expect(room).toHaveAttribute("data-raid-mode", "boss");
      await expect(room.locator(".rh-stage-name")).toHaveText("Cragmuff");
      await expect(room.locator('[data-raid-how="solo"]')).toBeVisible();
      await expect(room.locator(".rh-friend, [data-raid-invite]")).toHaveCount(
        0,
      );
      // With party: who plays and the party's rules, in the same place.
      await room.locator('[data-ui-raid-play="party"]').click();
      await expect(room.locator('[data-raid-how="party"]')).toBeVisible();
      await expect(room.locator(".rh-seat")).toHaveCount(1);
      await room.locator('[data-ui-raid-play="solo"]').click();
      // Every fighter with a trick against Grumblecrag.
      await expect(room.locator(".rh-pick")).toHaveCount(
        Object.keys(raidPerksOf("grumblecrag")).length,
      );
      await settle(page);
      const art = room.locator(".rh-poster img");
      expect(
        await art.evaluate((i: HTMLImageElement) => i.naturalWidth),
      ).toBeGreaterThanOrEqual(1200);
      {
        // Keep the face inside a filled stage with minimal zoom.
        // The source painting keeps its original ratio.
        const f = await bossFraming(page);
        expect(f.covers).toBe(true);
        expect(Math.abs(f.ratio - 1536 / 1024)).toBeLessThan(0.02);
        expect(f.x).toBeGreaterThan(0.19);
        expect(f.x).toBeLessThan(0.81);
        expect(f.y).toBeGreaterThan(0.15);
        expect(f.y).toBeLessThan(0.65);
        expect(f.zoom).toBeLessThan(1.12);
      }
      if (size.height > 1000) {
        // A tall window (the owner's, 4 Nov: its right side was mostly
        // empty): the Party tab fills most of its column, and shows all of
        // it with no scrolling. Since Next rewards left the tab (owner, 5
        // Nov; the Rewards tab has them) the seats, friends, good picks and
        // attacks fill about 70% of it.
        const fill = await room.locator(".rh-body").evaluate((b) => {
          const top = b.getBoundingClientRect().top;
          const last = b.lastElementChild!.getBoundingClientRect().bottom;
          return {
            share: (last - top) / b.clientHeight,
            scrolls: b.scrollHeight > b.clientHeight + 1,
          };
        });
        expect(fill.share).toBeGreaterThan(0.6);
        expect(fill.scrolls, "the whole Party tab in view").toBe(false);
      }
      // A screen of its own (raid-screen.css): the red Back in its
      // top-left corner, a finger big, inside the safe area.
      // (A desktop centres the page at 1440 px at most: the corner is the
      // page's.)
      const pageBack = await box(page, ".rh-room .rs-back");
      const pageBackPage = await box(page, ".rh-room");
      expect([pageBack.width, pageBack.height]).toEqual([44, 44]);
      expect(Math.abs(pageBack.x - pageBackPage.x)).toBeLessThanOrEqual(0.5);
      expect(pageBackPage.x).toBeGreaterThanOrEqual((inset?.left ?? 0) + 11.5);
      expect(pageBack.y - pageBackPage.y).toBeLessThanOrEqual(8);
      expect(pageBackPage.y).toBeLessThanOrEqual(10.5);
      expect(await layoutProblems(page, { inset, phone: size.phone })).toEqual(
        [],
      );
      await centred(
        page,
        `.rh-room .ui-actions .ui-btn:has-text("Start raid")`,
        "Start raid",
      );
      await centred(page, '.rh-room [data-ui-raid-play="solo"]', "Solo");
      // A gold button's icon is drawn in its label's colour, so icon and
      // label sit centred together (owner's note, 4 Nov).
      // (The page's Invite buttons left with its friends list, 6 Dec 2026:
      // Start raid is the gold button measured now.)
      // On a phone's 28 px gold button the measure counts the gradient's
      // light top band as ink (its 3 px rim is too thin to skip it), so
      // only left-right is measured there; at 8x zoom label and icon sit
      // within 0.3 px of the middle both ways.
      await centred(page, ".rh-room [data-raid-start]", "Start raid", {
        across: size.phone,
      });
      await centred(page, '.rh-room [data-ui-raid-tab="party"]', "Party tab");
      await snap(page, info, `raid-boss-${size.name}`);
      await room
        .locator(".rh-body")
        .evaluate((e) => e.scrollTo({ top: e.scrollHeight }));
      expect(await layoutProblems(page, { inset, phone: size.phone })).toEqual(
        [],
      );

      // The other tabs.
      await room.locator('[data-ui-raid-tab="attacks"]').click();
      await expect(room.locator("[data-raid-attack]")).toHaveCount(6);
      await expect(
        room.locator('[data-raid-attack][aria-pressed="true"]'),
      ).toHaveCount(1);
      expect(await layoutProblems(page, { inset, phone: size.phone })).toEqual(
        [],
      );
      await snap(page, info, `raid-attacks-${size.name}`);
      await room.locator('[data-ui-raid-tab="rewards"]').click();
      await expect(room.locator(".rh-reward.is-done")).toHaveCount(2);
      await settle(page);
      expect(await layoutProblems(page, { inset, phone: size.phone })).toEqual(
        [],
      );
      await snap(page, info, `raid-rewards-${size.name}`);
      // A reward opens its large preview (item-preview.ts; owner, 2 Dec
      // 2026), with the whole rule and what the item is: the card's line is
      // cut short on a phone (owner's question, 9 Nov). The longest rule is
      // the one to check.
      const cut = await room
        .locator(".rh-reward")
        .evaluateAll((cards) =>
          [...cards]
            .sort(
              (a, b) =>
                (b.getAttribute("title") ?? "").length -
                (a.getAttribute("title") ?? "").length,
            )
            .map((c) => (c as HTMLElement).dataset.raidReward!),
        );
      const id = cut[0];
      const reward = RAID_REWARDS.find((r) => r.id === id)!;
      const card = room.locator(`[data-raid-reward="${id}"]`);
      await expect(card).toHaveAttribute("title", reward.goal);
      await expect(card).toHaveAttribute("aria-haspopup", "dialog");
      await card.click();
      const preview = page.locator("[data-item-preview] .item-preview");
      await expect(preview).toBeVisible();
      await expect(preview.locator(".ip-name")).toHaveText(reward.name, {
        ignoreCase: true,
      });
      await expect(preview.locator(".ip-facts")).toContainText(reward.goal);
      await settle(page);
      // Nothing in it is cut short, and it stays inside the screen's safe
      // area with a 44 px close.
      expect(
        await preview.evaluate((m) =>
          Array.from(m.querySelectorAll(".ip-body *"))
            .filter(
              // Wider than its box, or taller where the box clips (a
              // display face's glyphs reach past a line box, whole).
              (t) =>
                !t.closest(".ui-bar, svg") &&
                (t.scrollWidth > t.clientWidth + 1 ||
                  (getComputedStyle(t).overflowY !== "visible" &&
                    t.scrollHeight > t.clientHeight + 1)),
            )
            .map((t) => t.textContent),
        ),
      ).toEqual([]);
      // Measured where the opening ends: CI's slow renderer can still be
      // scaling it in (the ✕ read 43.98 px on #1162's shard 30).
      await settleMotion(page);
      const pb = (await preview.boundingBox())!;
      const left = inset?.left ?? 0,
        right = inset?.right ?? 0;
      expect(pb.x).toBeGreaterThanOrEqual(left);
      expect(pb.x + pb.width).toBeLessThanOrEqual(size.width - right + 0.5);
      expect(pb.y).toBeGreaterThanOrEqual(0);
      expect(pb.y + pb.height).toBeLessThanOrEqual(size.height + 0.5);
      const close = (await page.locator("[data-ip-close]").boundingBox())!;
      expect(close.width).toBeGreaterThanOrEqual(44);
      expect(close.height).toBeGreaterThanOrEqual(44);
      await snap(page, info, `raid-reward-open-${size.name}`);
      // The ✕ closes it, the card has no in-place opening any more, and the
      // keyboard opens it too; Escape closes only the preview, and focus
      // comes back to the card.
      await page.locator("[data-ip-close]").click();
      await expect(page.locator("[data-item-preview]")).toHaveCount(0);
      await expect(card).not.toHaveAttribute("aria-expanded", /.*/);
      await card.focus();
      await page.keyboard.press("Enter");
      await expect(preview).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.locator("[data-item-preview]")).toHaveCount(0);
      await expect(room).toBeVisible();
      await expect(card).toBeFocused();
      await room.locator('[data-ui-raid-tab="guide"]').click();
      await expect(room.locator(".rh-chapters > li")).toHaveCount(3);
      expect(await layoutProblems(page, { inset, phone: size.phone })).toEqual(
        [],
      );
      await snap(page, info, `raid-guide-${size.name}`);
      // The page never scrolls sideways.
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      ).toBe(true);

      // Back up to the hall, on the card you came from; Escape leaves.
      await room.locator("[data-raid-back]").click();
      await expect(room).toHaveAttribute("data-raid-mode", "hall");
      await expect(
        room.locator('[data-raid-card="grumblecrag"]'),
      ).toBeFocused();
      // Escape leaves Raids, back to PLAY's mode screen it was opened
      // from (on its tab); Escape again, the Lobby.
      await page.keyboard.press("Escape");
      await expect(room).toHaveCount(0);
      await expect(page.locator(".play-modes")).toBeVisible();
      await expect(
        page.locator('.play-modes [data-play-tab="solo"]'),
      ).toHaveAttribute("aria-pressed", "true");
      await page.keyboard.press("Escape");
      await expect(page.locator(".play-modes")).toHaveCount(0);
      await expect(page.locator("#lobby-play")).toBeVisible();
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("Start raid goes to the game's own calls, solo after its confirm", async ({
  page,
}, info) => {
  await withRaids(page);
  const errors = await openLobby(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__events = [];
    const watched = ["create", "select", "ready"];
    w.__emit = (ev: string) => watched.includes(ev) && w.__events.push(ev);
    w.__reply = () => ({ ok: false, error: "Offline harness" });
  });
  const events = () => page.evaluate(() => (window as any).__events);
  await openRaidHall(page);
  const room = page.locator(".rh-room");
  await room.locator('[data-raid-card="grumblecrag"]').click();
  // The Party tab's attack strip opens the Attacks tab on that attack.
  await room.locator('[data-ui-raid-tab="party"]').click();
  const strip = room.locator("[data-raid-attack-go]").nth(2);
  const picked = await strip.getAttribute("data-raid-attack-go");
  await strip.click();
  await expect(room.locator(`[data-raid-attack="${picked}"]`)).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  // ...and shows it large: its own art and how to beat it. No practice.
  await expect(
    room.locator(`.rh-attack-big [data-attack-art="${picked}"]`),
  ).toBeVisible();
  await expect(room.locator(".rh-attack-tip")).toBeVisible();
  await expect(room.locator("[data-raid-practice]")).toHaveCount(0);
  await room.locator('[data-ui-raid-tab="party"]').click();
  // Start raid, solo: a room, your fighter, then ready.
  await page.evaluate(() => {
    (window as any).__room("raid", { boss: "grumblecrag" });
    (window as any).__events = [];
  });
  // Solo asks once, with the boss's tips and the revive rule; Cancel
  // starts nothing.
  await room.locator('[data-raid-start="solo"]').click();
  const ask = page.locator("[data-ui-confirm]");
  await expect(ask).toBeVisible();
  await expect(ask.locator('[data-solo-start="raid"] li')).toHaveCount(3);
  await expect(ask.locator(".solo-start-rule")).toContainText("self-revive");
  await expect(ask.locator(".ui-btn.is-primary")).toHaveText("Start");
  await snap(page, info, "raid-solo-confirm-1280x720");
  await ask.locator("[data-ui-cancel]").click();
  await expect(ask).toHaveCount(0);
  await expect(room).toBeVisible();
  expect(await events()).toEqual([]);
  await room.locator('[data-raid-start="solo"]').click();
  await page.locator("[data-ui-confirm-ok]").click();
  await expect(room).toHaveCount(0);
  await expect
    .poll(async () => (await events()).slice(0, 3))
    .toEqual(["create", "select", "ready"]);
  expect(errors).toEqual([]);
});

test("a party's leader raids with it; a member waits for the leader", async ({
  page,
}) => {
  await withRaids(page);
  const errors = await openLobby(page);
  const party = (leader: string) =>
    page.evaluate(
      ([me, pal, leader]) =>
        (window as any).__sock.fire("party", {
          code: "PARTY2",
          leader,
          members: [
            { id: me, name: "tester", character: "voltkit" },
            { id: pal, name: "Pal", character: "tidefin" },
          ],
        }),
      [ME, PAL, leader],
    );
  await party(ME);
  // In a party PLAY opens on Party; its Raids tile opens the page on
  // Party: the party's seats and rules, Solo off.
  await openRaidHall(page);
  const room = page.locator(".rh-room");
  await room.locator('[data-raid-card="grumblecrag"]').click();
  await expect(room.locator('[data-raid-how="party"]')).toBeVisible();
  await expect(room.locator(".rh-seat")).toHaveCount(2);
  await expect(room.locator(".rh-seat").nth(1)).toContainText("Pal");
  await expect(room.locator('[data-ui-raid-play="solo"]')).toBeDisabled();
  await expect(room.locator('[data-raid-start="party"]')).toBeEnabled();
  await expect(room.locator(".rh-foot-note")).toContainText("2 of 4 seats");
  // The leader changes: the open page follows.
  await party(PAL);
  await expect(room.locator("[data-raid-start]")).toBeDisabled();
  await expect(room.locator(".rh-foot-note")).toHaveText(
    "Your party leader starts the raid.",
  );
  expect(errors).toEqual([]);
});

test("Raids by keyboard, with reduced motion and Low graphics", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await page.addInitScript(() => localStorage.setItem("ea-graphics", "low"));
    await withRaids(page);
    const errors = await openLobby(page);
    await openRaidHall(page);
    const room = page.locator(".rh-room");
    await expect(room).toHaveAttribute("data-graphics", "low");
    // Focus starts on the first card; arrows move across the grid.
    await expect(room.locator('[data-raid-card="grumblecrag"]')).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(room.locator('[data-raid-card="tidewyrm"]')).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("Enter");
    await expect(room).toHaveAttribute("data-raid-mode", "boss");
    // Tabs follow the arrows.
    await expect(room.locator('[data-ui-raid-tab="party"]')).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(room.locator('[data-ui-raid-tab="attacks"]')).toHaveAttribute(
      "aria-selected",
      "true",
    );
    // Nothing moves: no running animations inside the panel.
    expect(
      await room.evaluate(
        (el) =>
          el
            .getAnimations({ subtree: true })
            .filter((a) => a.playState === "running").length,
      ),
    ).toBe(0);
    expect(
      await room.evaluate(
        (el) =>
          getComputedStyle(el.querySelector(".ui-split-main")!).backdropFilter,
      ),
    ).toBe("none");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("phones the size of an iPhone SE keep the boss page's actions in reach", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 568, height: 320 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await withRaids(page);
    const errors = await openLobby(page);
    await openRaidHall(page);
    const room = page.locator(".rh-room");
    await room.locator('[data-raid-card="grumblecrag"]').click();
    const main = await box(page, ".rh-room .ui-split-main");
    for (const sel of ["[data-raid-start]", '[data-ui-raid-play="party"]'])
      expect(inside(await box(page, sel), main)).toBe(true);
    // The Lobby doesn't stay scrolled: bringing a card into view used to
    // scroll it up under the header now and then and leave it there. (In
    // Poster it has nothing to scroll at this size: a scroll doesn't take,
    // and the check is that it is back at the top either way.)
    expect(
      await page.evaluate(async () => {
        const layer = document.querySelector(".lobby-layer")!;
        layer.scrollTop = 40;
        // Scroll events come with the next frame.
        await new Promise((r) => requestAnimationFrame(() => setTimeout(r)));
        return layer.scrollTop;
      }),
    ).toBe(0);
    // The HUD at this width is the Lobby's (its own spec); the panel's rules hold.
    expect(
      (await layoutProblems(page, { phone: true })).filter(
        (p) => !/^(scenes|coins|profile|settings)\b/.test(p),
      ),
    ).toEqual([]);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

/* Pictures on a boss's Rewards tab are whole (the reward boxes clip): a
   frame keeps its ornaments (drawn to the box's edge it loses a crown, a
   tassel, leaves), and a skin or colors shows the whole fighter. Every boss,
   with no stars and with every frame's stars earned. */
const STARRED = {
  ...RAIDS,
  bosses: Object.fromEntries(
    [
      "grumblecrag",
      "emberwing",
      "tidewyrm",
      "gloomshade",
      "somnara",
      "prismatail",
      "storm-twins",
    ].map((id) => [id, { clears: 100, highestPeril: 3 }]),
  ),
};
for (const size of [SIZES[1], SIZES[4]])
  for (const [label, raids] of [
    ["no stars", { ...RAIDS, bosses: {} }],
    ["every star", STARRED],
  ] as const)
    test(`every boss's reward pictures fit their boxes at ${size.name}, ${label}`, async ({
      browser,
    }) => {
      test.setTimeout(150_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
        reducedMotion: "reduce",
      });
      try {
        const page = await context.newPage();
        await withRaids(page, raids);
        const errors = await openLobby(page);
        if (size.island) await setInsets(page, ISLAND);
        await openRaidHall(page);
        const room = page.locator(".rh-room");
        await expect(room.locator("[data-raid-card]")).toHaveCount(7);
        const bosses = await room
          .locator("[data-raid-card]")
          .evaluateAll((cards) =>
            cards.map((c) => (c as HTMLElement).dataset.raidCard!),
          );
        const bad: string[] = [];
        let frames = 0;
        for (const boss of bosses) {
          await page.click(`.rh-room [data-raid-card="${boss}"]`);
          await room.locator('[data-ui-raid-tab="rewards"]').click();
          await expect(room.locator(".rh-rewards.is-all")).toBeVisible();
          const r = await clippedFrames(
            page,
            ".rh-room .rh-reward-art:has(> [data-frame-stars])",
          );
          frames += r.count;
          bad.push(...r.bad.map((b) => `${boss}: ${b}`));
          // Skins, colors, auras, entrances and finales: the picture and
          // what is drawn in it are the box's size, not a fighter's 84 px
          // shown through a smaller window.
          bad.push(
            ...(
              await room.locator(".rh-reward-art").evaluateAll((arts) =>
                arts.flatMap((art) => {
                  const box = art.getBoundingClientRect();
                  return Array.from(
                    art.querySelectorAll<HTMLElement>(
                      ":scope > *, :scope > .raid-cosmetic-preview > :is(svg, img, canvas)",
                    ),
                  )
                    .filter((e) => {
                      const r = e.getBoundingClientRect();
                      return (
                        r.width > box.width + 0.5 || r.height > box.height + 0.5
                      );
                    })
                    .map(
                      (e) =>
                        `${art.closest("[data-raid-reward]")?.getAttribute("data-raid-reward")}: ${e.tagName.toLowerCase()} ${Math.round(e.getBoundingClientRect().width)} px in a ${Math.round(box.width)} px box`,
                    );
                }),
              )
            ).map((b) => `${boss}: ${b}`),
          );
          // Every reward's name whole on its closed card, on two lines where
          // one is too short: a phone's title cards are a third of the row,
          // and 12 of the 79 names ended in "…" at 852 x 393 with the island
          // (25 Nov 2026). The text's own width, not scrollWidth: a name
          // running into the 18 px kept for the earned tick didn't show
          // there.
          bad.push(
            ...(
              await room
                .locator(".rh-reward:not(.is-open) .rh-reward-text b")
                .evaluateAll((names) =>
                  names.flatMap((b) => {
                    const cs = getComputedStyle(b);
                    const right =
                      b.getBoundingClientRect().right -
                      parseFloat(cs.paddingRight) -
                      parseFloat(cs.borderRightWidth);
                    const range = document.createRange();
                    range.selectNodeContents(b);
                    const wide = [...range.getClientRects()].some(
                      (r) => r.right > right + 0.5,
                    );
                    // Nor cut by the card's two-line text area (titles).
                    const below =
                      b.getBoundingClientRect().bottom >
                      b.parentElement!.getBoundingClientRect().bottom + 0.5;
                    return wide || below || b.scrollHeight > b.clientHeight + 1
                      ? [`name cut: ${b.textContent}`]
                      : [];
                  }),
                )
            ).map((b) => `${boss}: ${b}`),
          );
          await room.locator("[data-raid-back]").click();
          await expect(room).toHaveAttribute("data-raid-mode", "hall");
        }
        // Each boss gives a frame.
        expect(frames).toBeGreaterThanOrEqual(7);
        expect(bad).toEqual([]);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
