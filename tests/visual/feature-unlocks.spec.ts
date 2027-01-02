import { expect, test, type Page } from "@playwright/test";
import {
  hubMenu,
  openHub,
  openPlayModes,
  settle,
  skipTour,
  snap,
} from "./helpers";

// Features that open by level (feature-unlocks.ts): a new player's Lobby
// shows every button, the side systems with a padlock and the level that
// opens them; a tap says when; a level that opens one shows the "Unlocked"
// sheet once; an older account sees no padlocks at all.
const ACCOUNT = "11111111-1111-4111-8111-111111111111";
/** Total XP at the start of each level (packages/shared/src/journey.ts). */
const XP = { 1: 0, 2: 100, 3: 225, 4: 375, 5: 550, 6: 750 } as const;
async function playerAt(
  page: Page,
  level: keyof typeof XP,
  o: { matches?: number; seen?: number } = {},
) {
  await skipTour(page);
  await page.addInitScript(
    ({ xp, matches, seen, account }) => {
      const w = window as any;
      w.__economyPatch = {
        journey: {
          xp,
          recent: [],
          season: {
            id: "2026-10",
            xp: 0,
            week: "2026-W43",
            goals: {},
            completed: [],
          },
          unlocked: [],
        },
      };
      w.__accountPatch = { title: null, titleColor: null };
      w.__progress = {
        matches,
        wins: 0,
        fighters: {},
        achievements: [],
        season: { id: "2026-10", matches: 0, wins: 0 },
      };
      try {
        if (seen && localStorage.getItem(`arena-unlocks:${account}`) === null)
          localStorage.setItem(`arena-unlocks:${account}`, String(seen));
      } catch {
        /* No storage. */
      }
    },
    { xp: XP[level], matches: o.matches ?? 0, seen: o.seen, account: ACCOUNT },
  );
}
type Box = { x: number; y: number; width: number; height: number };
const within = (inner: Box, outer: Box, slack = 0.5) =>
  inner.x >= outer.x - slack &&
  inner.y >= outer.y - slack &&
  inner.x + inner.width <= outer.x + outer.width + slack &&
  inner.y + inner.height <= outer.y + outer.height + slack;

const SIZES = [
  { width: 667, height: 375, phone: true },
  { width: 844, height: 390, phone: true },
  {
    width: 852,
    height: 393,
    phone: true,
    inset: { left: 59, right: 59, bottom: 21, top: 0 },
  },
  { width: 1440, height: 900, phone: false },
];
for (const size of SIZES) {
  const name = `${size.width}x${size.height}${size.inset ? "-notch" : ""}`;
  test(`a new player's Lobby shows what is still locked, and when it opens (${name})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await playerAt(page, 1);
      const errors = await openHub(page);
      if (size.inset) {
        await page.evaluate((inset) => {
          for (const [key, value] of Object.entries(inset))
            document.documentElement.style.setProperty(
              `--safe-${key}`,
              `${value}px`,
            );
        }, size.inset);
        await page.waitForTimeout(100);
      }
      const rail = (action: string) =>
        page.locator(`.lobby-rail [data-lobby-action="${action}"]`);
      // The side systems wear the padlock with their level; playing,
      // fighters and friends never do.
      for (const [action, level] of [
        ["missions", 3],
        ["shop", 5],
        ["ranks", 6],
      ] as const) {
        await expect(rail(action)).toHaveClass(/is-locked/);
        await expect(rail(action).locator(".feature-lock")).toHaveText(
          `Lv ${level}`,
        );
        await expect(rail(action)).toHaveAttribute(
          "aria-label",
          new RegExp(`opens at level ${level}$`),
        );
        // The pill sits inside its button, where the icon was: on a phone's
        // rail (icons over names) centred over the name; on the desktop's
        // text rail centred on the icons' column, clear of the name, which
        // starts where every other name does.
        const b = (await rail(action).boundingBox())!,
          pill = (await rail(action).locator(".feature-lock").boundingBox())!,
          name = (await rail(action).locator(":scope > span").boundingBox())!,
          icon = (await rail("fighters")
            .locator(".lobby-rail-icon")
            .boundingBox())!,
          names = (await rail("fighters")
            .locator(":scope > span")
            .boundingBox())!;
        expect(within(pill, b), `${action}'s pill inside its button`).toBe(
          true,
        );
        if (size.phone)
          expect(
            Math.abs(pill.x + pill.width / 2 - (b.x + b.width / 2)),
            `${action}'s pill centred`,
          ).toBeLessThanOrEqual(1);
        else {
          expect(
            Math.abs(pill.x + pill.width / 2 - (icon.x + icon.width / 2)),
            `${action}'s pill centred on the icons' column`,
          ).toBeLessThanOrEqual(1);
          expect(
            name.x - (pill.x + pill.width),
            `${action}'s pill clear of its name`,
          ).toBeGreaterThanOrEqual(4);
          expect(
            Math.abs(name.x - names.x),
            `${action}'s name starts where the others do`,
          ).toBeLessThanOrEqual(1);
          expect(
            name.x + name.width,
            `${action}'s name inside its button`,
          ).toBeLessThanOrEqual(b.x + b.width + 0.5);
        }
        // Still a finger tall.
        expect(b.height).toBeGreaterThanOrEqual(size.height < 380 ? 40 : 44);
      }
      // The Wardrobe is open from the start (16 Dec): a new player who
      // earns a look (a boss's drop at Lv 2) can put it on.
      for (const action of ["fighters", "wardrobe", "friends"])
        await expect(rail(action)).not.toHaveClass(/is-locked/);
      // The Plaza's tab: locked, its pill inside the switch.
      const plaza = page.locator('#hub-scenes [data-hub-scene="plaza"]');
      await expect(plaza).toHaveClass(/is-locked/);
      await expect(plaza.locator(".feature-lock")).toHaveText("Lv 4");
      // Its pill rides the tab's corner: on screen, on the tab's right
      // half (clear of the Lobby tab), and the switch keeps its place
      // between the player card and the coins.
      const scenes = (await page.locator("#hub-scenes").boundingBox())!,
        profile = (await page.locator("#account-profile").boundingBox())!,
        coins = (await page.locator("#account-coins > *").boundingBox())!,
        tab = (await plaza.boundingBox())!,
        tabPill = (await plaza.locator(".feature-lock").boundingBox())!;
      expect(tabPill.y).toBeGreaterThanOrEqual(0);
      expect(tabPill.x).toBeGreaterThanOrEqual(tab.x);
      expect(tabPill.x + tabPill.width).toBeLessThanOrEqual(coins.x - 4);
      expect(scenes.x).toBeGreaterThanOrEqual(profile.x + profile.width);
      expect(scenes.x + scenes.width).toBeLessThanOrEqual(coins.x);
      // Missions has no card of its own (owner, 9 Dec): the rail's button
      // carries its padlock, and the Lobby shows no second Missions control.
      await expect(page.locator("#lobby-missions-card")).toHaveCount(0);
      await expect(rail("missions").locator(".feature-lock")).toHaveText(
        "Lv 3",
      );
      await snap(page, info, `locks-lobby-${name}`);

      // A tap on a locked button says when it opens, and opens nothing.
      await rail("missions").click();
      await expect(page.locator("#toast")).toContainText(
        "Daily Missions open at Lv 3",
      );
      await expect(page.locator(".ui-panel")).toHaveCount(0);
      await snap(page, info, `locks-toast-${name}`);
      await plaza.click();
      await expect(page.locator("#toast")).toHaveText(
        "The Plaza opens at Lv 4",
      );
      // One line, clear of the player card and the coins.
      const toast = (await page.locator("#toast").boundingBox())!;
      expect(toast.height).toBeLessThanOrEqual(44);
      await expect(page.locator("#lobby-play")).toBeVisible();
      await expect(
        page.locator('#hub-scenes [data-hub-scene="lobby"]'),
      ).toHaveAttribute("aria-pressed", "true");

      // Getting started: the boss step shows the padlock where Go was.
      await page.locator("#lobby-guide").click();
      const sheet = page.locator("[data-guide]");
      await expect(sheet.locator('[data-guide-go="bot"]')).toBeVisible();
      await expect(sheet.locator('[data-guide-go="raid"]')).toHaveCount(0);
      await expect(
        sheet.locator(".guide-step").nth(1).locator(".feature-lock"),
      ).toHaveText("Lv 2");
      // The sheet's title reads whole: with no tabs beside it, it has the
      // masthead to itself ("GETTING STAR…" at 1440 x 900: UI audit, 27 Nov).
      const title = await sheet
        .locator(".ui-panel-head .ui-title")
        .evaluate((t) => ({
          text: t.textContent,
          cut: t.scrollWidth - t.clientWidth,
        }));
      expect(title.text).toBe("Getting started");
      expect(title.cut).toBeLessThanOrEqual(0);
      await snap(page, info, `locks-guide-${name}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

  test(`PLAY's mode screen says what is still locked, and when it opens (${name})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      // Lv 1 still, the coached bot match played (lost): PLAY now opens
      // the mode screen rather than the Easy bot.
      await playerAt(page, 1, { matches: 1 });
      await page.addInitScript((account) => {
        try {
          localStorage.setItem(
            `arena-guide:${account}`,
            JSON.stringify({ done: { bot: true }, started: true }),
          );
        } catch {
          /* No storage. */
        }
      }, ACCOUNT);
      const errors = await openHub(page);
      if (size.inset) {
        await page.evaluate((inset) => {
          for (const [key, value] of Object.entries(inset))
            document.documentElement.style.setProperty(
              `--safe-${key}`,
              `${value}px`,
            );
        }, size.inset);
        await page.waitForTimeout(100);
      }
      await openPlayModes(page);
      await settle(page);
      const tile = (id: string) =>
        page.locator(`.play-modes .pm-tile[data-play="${id}"]`);
      // Raids and the Spire open at Lv 2: each tile says so in its line,
      // in full, and can't be picked. (The Plaza is its own tab, not a
      // mode: owner, 5 Dec 2026.)
      for (const [id, level] of [
        ["raid", 2],
        ["spire", 2],
      ] as const) {
        await expect(tile(id)).toHaveAttribute("aria-disabled", "true");
        const why = tile(id).locator(".pm-tile-text small");
        await expect(why).toHaveText(`Opens at Lv ${level}`);
        expect(
          await why.evaluate(
            (el) =>
              el.scrollWidth <= el.clientWidth + 1 &&
              el.scrollHeight <= el.clientHeight + 1,
          ),
          `${id}'s reason reads in full`,
        ).toBe(true);
        // As tall as an open tile (the name stays on one line).
        expect((await tile(id).boundingBox())!.height).toBeLessThanOrEqual(
          (await tile("practice").boundingBox())!.height + 1,
        );
      }
      // Playing is open: the cards, practice, the bots and a private room.
      for (const id of ["quick", "teams", "ffa", "roulette"])
        await expect(
          page.locator(`.play-modes .pm-card[data-play="${id}"]`),
        ).not.toHaveAttribute("aria-disabled", "true");
      await expect(tile("practice")).not.toHaveAttribute(
        "aria-disabled",
        "true",
      );
      await expect(page.locator(".play-modes .pm-bots")).not.toHaveAttribute(
        "aria-disabled",
        "true",
      );
      for (const level of ["easy", "normal", "hard"])
        await expect(
          page.locator(`.play-modes [data-play="bot-${level}"]`),
        ).not.toHaveAttribute("aria-disabled", "true");
      await snap(page, info, `locks-modes-${name}`);
      // A tap on a locked tile opens nothing: the screen stays, its line
      // still saying when.
      await tile("raid").click({ force: true });
      await expect(tile("raid")).toHaveClass(/is-nope/);
      await expect(page.locator(".play-modes")).toBeVisible();
      await expect(page.locator(".ui-panel")).toHaveCount(0);
      await page.keyboard.press("Escape");
      await expect(page.locator(".play-modes")).toHaveCount(0);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

  test(`the first win's level shows what it unlocked, once (${name})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      // This browser last saw the account at Lv 1; it is Lv 2 now.
      await playerAt(page, 2, { matches: 1, seen: 1 });
      const errors = await openHub(page);
      const sheet = page.locator("[data-ui-confirm] .ui-modal");
      await expect(sheet).toBeVisible();
      await expect(sheet.locator(".ui-kicker")).toHaveText("Level 2");
      await expect(sheet.locator(".ui-title")).toHaveText(
        "Unlocked: Boss Raids",
      );
      await expect(sheet.locator(".unlock-sub")).toContainText(
        "Take on a boss",
      );
      await expect(sheet.locator(".ui-ledger")).toContainText(
        "Daily Missions · Lv 3",
      );
      // The whole dialog is on screen, nothing scrolls sideways.
      const box = (await sheet.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(size.inset?.left ?? 0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(
        size.width - (size.inset?.right ?? 0),
      );
      expect(box.y + box.height).toBeLessThanOrEqual(size.height);
      expect(
        await sheet.evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBeLessThanOrEqual(1);
      await snap(page, info, `unlock-sheet-${name}`);
      // Raids are open now (PLAY's tile: no Raids on the rail since 6 Dec
      // 2026); the next one still wears its padlock.
      await expect(
        page.locator('.lobby-rail [data-lobby-action="missions"]'),
      ).toHaveClass(/is-locked/);

      // Open goes to the feature.
      await sheet.locator("[data-ui-confirm-ok]").click();
      await expect(page.locator("[data-ui-confirm]")).toHaveCount(0);
      await expect(
        page.locator(".ui-panel.rh-room:not([data-ui-leaving])"),
      ).toBeVisible({ timeout: 20_000 });

      // Once: a reload at the same level shows no sheet.
      await page.reload();
      await page.waitForFunction(() => !!(window as any).__sock);
      await expect
        .poll(async () => {
          await page.evaluate(() => (window as any).__sock.fire("connect"));
          return page.locator("#lobby-play").isVisible();
        })
        .toBe(true);
      await expect(
        page.locator('.lobby-rail [data-lobby-action="missions"]'),
      ).toHaveClass(/is-locked/);
      await page.waitForTimeout(1500);
      await expect(page.locator("[data-ui-confirm]")).toHaveCount(0);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

/** A level gained with a screen open, as by a mission's XP claimed on it. */
async function reach(page: Page, level: keyof typeof XP) {
  await page.evaluate((xp) => {
    const w = window as any;
    w.__economyPatch.journey.xp = xp;
    w.__sock.fire("economy-changed");
  }, XP[level]);
  await expect(
    page.getByText(`Lv ${level}`, { exact: true }).first(),
  ).toBeVisible();
}

test("a level gained on another screen shows what it unlocked as that screen closes", async ({
  page,
}) => {
  await playerAt(page, 1, { matches: 1, seen: 1 });
  const errors = await openHub(page);
  const sheet = page.locator("[data-ui-confirm] .ui-modal");
  await hubMenu(page, "fighters");
  await expect(page.locator(".roster-room")).toBeVisible();
  await reach(page, 2);
  await expect(sheet).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(sheet.locator(".ui-title")).toHaveText("Unlocked: Boss Raids");
  // Once: closing another screen later brings no second one.
  await sheet.locator("[data-ui-cancel]").click();
  await expect(sheet).toHaveCount(0);
  await hubMenu(page, "fighters");
  await expect(page.locator(".roster-room")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".roster-room:visible")).toHaveCount(0);
  await page.waitForTimeout(600);
  await expect(sheet).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("choosing a fighter closes its screen: what waited for the Lobby comes up then too", async ({
  page,
}) => {
  await playerAt(page, 1, { matches: 1, seen: 1 });
  const errors = await openHub(page);
  const sheet = page.locator("[data-ui-confirm] .ui-modal"),
    roster = page.locator(".roster-room:visible");
  await hubMenu(page, "fighters");
  await expect(roster).toBeVisible();
  await reach(page, 2);
  await roster.locator('[data-roster-card="tidefin"]').click();
  await roster.locator("[data-roster-select]").click();
  await expect(sheet.locator(".ui-title")).toHaveText("Unlocked: Boss Raids");
  await expect(roster).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("a screen that closes to start a match brings no sheet while the room is made", async ({
  page,
}) => {
  await playerAt(page, 1, { matches: 0, seen: 1 });
  const errors = await openHub(page);
  await page.locator("#lobby-guide").click();
  const go = page.locator('[data-guide] [data-guide-go="bot"]');
  await expect(go).toBeVisible();
  await reach(page, 2);
  // A slow server: the match is asked for and not there yet.
  await page.evaluate(() => {
    const w = window as any;
    w.__reply = (ev: string) => {
      w.__asked = [...(w.__asked ?? []), ev];
      return new Promise(() => {});
    };
  });
  await go.click();
  await expect
    .poll(() => page.evaluate(() => (window as any).__asked))
    .toContain("bot-match");
  await page.waitForTimeout(1000);
  await expect(page.locator("[data-guide]")).toHaveCount(0);
  await expect(page.locator("[data-ui-confirm]")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("levels gained together show in one sheet, and an account seen for the first time gets none", async ({
  page,
}, info) => {
  // Lv 1 last time, Lv 4 now: three features in one sheet.
  await playerAt(page, 4, { matches: 6, seen: 1 });
  const errors = await openHub(page);
  const sheet = page.locator("[data-ui-confirm] .ui-modal");
  await expect(sheet).toBeVisible();
  await expect(sheet.locator(".ui-title")).toHaveText("Unlocked");
  await expect(sheet.locator(".ui-ledger dt")).toHaveText([
    "Boss Raids",
    "Daily Missions",
    "The Plaza",
    "Next",
  ]);
  await expect(sheet.locator(".ui-ledger dd").last()).toHaveText(
    "The Shop · Lv 5",
  );
  await snap(page, info, "unlock-sheet-three");
  await sheet.locator("[data-ui-cancel]").click();
  await expect(page.locator("[data-ui-confirm]")).toHaveCount(0);
  // Later stays on the Lobby.
  await expect(page.locator(".ui-panel")).toHaveCount(0);
  // The Plaza opens now; the Shop and Ranks are still to come.
  await expect(
    page.locator('#hub-scenes [data-hub-scene="plaza"]'),
  ).not.toHaveClass(/is-locked/);
  await expect(
    page.locator('.lobby-rail [data-lobby-action="shop"]'),
  ).toHaveClass(/is-locked/);
  expect(errors).toEqual([]);
});

test("an account this browser has never seen keeps quiet, and an older account has no padlocks", async ({
  page,
}) => {
  // The harness account as it is: far past every unlock, nothing remembered.
  await skipTour(page);
  const errors = await openHub(page);
  await expect(page.locator("#lobby-play")).toBeVisible();
  await expect(page.locator(".is-locked")).toHaveCount(0);
  await expect(page.locator(".feature-lock")).toHaveCount(0);
  // Nothing on PLAY's mode screen is locked.
  await openPlayModes(page);
  await expect(page.locator(".play-modes [aria-disabled]")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(page.locator(".play-modes")).toHaveCount(0);
  await page.waitForTimeout(1500);
  await expect(page.locator("[data-ui-confirm]")).toHaveCount(0);
  // Its level is remembered, so a later level-up doesn't replay old unlocks.
  expect(
    await page.evaluate(
      (a) => Number(localStorage.getItem(`arena-unlocks:${a}`)),
      ACCOUNT,
    ),
  ).toBeGreaterThanOrEqual(6);
  expect(errors).toEqual([]);
});
