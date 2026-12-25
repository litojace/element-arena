import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { openLobby, snap } from "./helpers";
import { settled, spills } from "./ui-checks";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";
import { KAI_FRIEND, myHistory } from "./history-fixture";
import { expectMarksWhole } from "./marks-cut";
import { roadProblems } from "./mastery-players";

// The player card, Friends, Ranks and match history in every language
// (apps/client/src/i18n/areas/players/, docs/localization.md): what
// profile.spec, ranks-friends.spec and match-history.spec hold in English
// holds in Vietnamese, Spanish, Chinese, Japanese and Korean too, on the
// smallest phone held sideways (every state), with the Dynamic Island and on
// a desktop (each screen's first view): the shared layout rules, nothing
// spilling out of its box, no word cut off with "…", every tab and button
// whole.
const LANGS: Locale[] = ["vi", "es", "zh-Hans", "ja", "ko"];
const SIZES = [
  { width: 667, height: 375, phone: true, island: false, all: true },
  { width: 852, height: 393, phone: true, island: true, all: false },
  { width: 1440, height: 900, phone: false, island: false, all: false },
];
type Size = (typeof SIZES)[number];
const label = (s: Size) => `${s.width}x${s.height}${s.island ? "-island" : ""}`;

const PROGRESS = {
  matches: 214,
  wins: 121,
  fighters: {
    voltkit: { matches: 64, wins: 40 },
    cindrake: { matches: 31, wins: 12 },
    tidefin: { matches: 16, wins: 9 },
    lumoth: { matches: 6, wins: 2 },
  },
  achievements: [],
  season: { id: "2026-12", matches: 3, wins: 1 },
  rating: {
    rating: 1110,
    matches: 62,
    peak: 1140,
    rank: "Flare III",
    placementLeft: 0,
    next: { name: "Flare II", at: 1140 },
    honors: 12,
    shield: true,
  },
  rivals: [
    {
      name: "Maximiliano",
      avatar: null,
      theirWins: 3,
      myWins: 1,
      beaten: false,
    },
  ],
};
const id = (n: number) =>
  `44444444-4444-4444-8444-${String(n).padStart(12, "0")}`;
const FRIENDS = {
  code: "a1b2c3d4",
  friends: [
    KAI_FRIEND,
    {
      id: id(2),
      name: "Mina",
      online: true,
      activity: "match",
      room: "ABCD12",
      fighter: "lumoth",
    },
    {
      id: id(3),
      name: "Rae",
      online: true,
      activity: "town",
      fighter: "tidefin",
    },
    {
      id: id(4),
      name: "Juniper",
      online: false,
      lastOnline: new Date(Date.now() - 2.2 * 3600e3).toISOString(),
      fighter: "terradon",
    },
  ],
  incoming: [{ id: id(9), name: "Pip" }],
  outgoing: [{ id: id(10), name: "Quinn" }],
};
const EMPTY = { code: "a1b2c3d4", friends: [], incoming: [], outgoing: [] };

/**
 * The shared layout rules, nothing spilling out of `root`, and no text
 * there ending in "…" (names excepted: a 20-letter name may, and so may
 * a match row's "vs <name>" line, cut in English too).
 */
async function fits(
  page: Page,
  info: TestInfo,
  root: string,
  size: Size,
  what: string,
  shot: string,
) {
  await settled(page, root);
  // The picture first, so a failure can be looked at.
  await expectMarksWhole(page, shot);
  await snap(page, info, shot);
  expect(
    await layoutProblems(page, {
      inset: size.island ? ISLAND : undefined,
      phone: size.phone,
    }),
    `${what}: layout`,
  ).toEqual([]);
  expect(await spills(page, root), `${what}: spills`).toEqual([]);
  const cut = await page.evaluate((root) => {
    const out: string[] = [];
    for (const el of Array.from(
      document.querySelectorAll<HTMLElement>(`${root} *`),
    )) {
      if (!el.offsetParent) continue;
      if (
        el.matches(
          ".mh-name, .mh-main > b, .fr-row b, .rk-name b, .pf-card-name, .pf-rival-name, .pf-name-now, .sr-only",
        )
      )
        continue;
      const own = Array.from(el.childNodes).some(
        (n) => n.nodeType === 3 && n.textContent!.trim(),
      );
      if (!own) continue;
      const cs = getComputedStyle(el);
      if (cs.textOverflow === "ellipsis" && el.scrollWidth > el.clientWidth)
        out.push(el.textContent!.trim().slice(0, 40));
    }
    return out;
  }, root);
  expect(cut, `${what}: words cut with …`).toEqual([]);
}

async function open(page: Page, lang: Locale, size: Size, friends: unknown) {
  await page.addInitScript(
    ({ lang, progress, friends, mine }) => {
      localStorage.setItem("ea-locale", lang);
      const w = window as any;
      w.__progress = progress;
      w.__friends = friends;
      w.__history = { me: mine };
      w.__historyRating = progress.rating;
    },
    { lang, progress: PROGRESS, friends, mine: myHistory() },
  );
  const errors = await openLobby(page);
  if (size.island) await setInsets(page, ISLAND);
  expect(await page.evaluate(() => document.documentElement.lang)).toBe(lang);
  return errors;
}

async function close(page: Page, root: string) {
  await page.locator(`${root} [data-ui-close]`).click();
  await expect(page.locator(root)).toBeHidden();
}

for (const lang of LANGS)
  for (const size of SIZES)
    test(`players' screens in ${lang} fit at ${label(size)}`, async ({
      browser,
    }, info) => {
      test.setTimeout(150_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      const m = MESSAGES[lang];
      const at = `${lang}-${label(size)}`;
      try {
        const page = await context.newPage();
        const errors = await open(page, lang, size, FRIENDS);

        // The player card: Overview, then (phones) the Matches tab with a
        // match's board open, and Titles.
        await page.click("#account-profile");
        const card = ".profile-panel";
        await expect(
          page.locator(`${card} .ui-panel-head .ui-kicker`),
        ).toHaveText(m["players.card"]);
        await expect(page.locator(`${card} .pf-tile small`).first()).toHaveText(
          m["players.tile.matches"],
        );
        await fits(page, info, card, size, "player card", `players-${at}-card`);
        if (size.all) {
          await page.locator('[data-ui-profile-tab="matches"]').click();
          await expect(page.locator(`${card} .mh-row`).first()).toBeVisible();
          await expect(page.locator(`${card} #mh-h`)).toHaveText(
            m["players.history.title"],
          );
          await fits(
            page,
            info,
            card,
            size,
            "match history",
            `players-${at}-history`,
          );
          await page.locator(`${card} .mh-row .mh-sum`).nth(1).click();
          await expect(page.locator(`${card} .mh-detail`)).toBeVisible();
          await fits(
            page,
            info,
            card,
            size,
            "a match's board",
            `players-${at}-history-board`,
          );
        }
        // Mastery at every size, with a road open: Wombolder's, the title
        // that runs longest.
        await page.locator('[data-ui-profile-tab="mastery"]').click();
        await expect(page.locator(`${card} .ms-tile`)).toHaveCount(18);
        await fits(page, info, card, size, "mastery", `players-${at}-mastery`);
        await page
          .locator(`${card} .ms-tile[data-mastery-fighter="wombolder"]`)
          .click();
        await expect(page.locator(`${card} .ms-road`)).toBeVisible();
        await fits(
          page,
          info,
          card,
          size,
          "a mastery road",
          `players-${at}-mastery-road`,
        );
        expect(await roadProblems(page.locator(card))).toEqual([]);
        await close(page, card);

        // Friends: the list, a friend's options, Requests.
        await page.click('.lobby-rail [data-lobby-action="friends"]');
        const sheet = ".friends-sheet";
        await expect(page.locator(`${sheet} .ui-title`)).toHaveText(
          m["players.friends"],
        );
        await expect(page.locator(`${sheet} .fr-row`).first()).toBeVisible();
        await fits(page, info, sheet, size, "friends", `players-${at}-friends`);
        if (size.all) {
          await page
            .locator(`${sheet} [data-friend-menu="${KAI_FRIEND.id}"]`)
            .click();
          await expect(
            page.locator(`${sheet} #fr-opts-${KAI_FRIEND.id}`),
          ).toBeVisible();
          await fits(
            page,
            info,
            sheet,
            size,
            "a friend's options",
            `players-${at}-friend-options`,
          );
          await page.click('[data-ui-friends-tab="requests"]');
          await expect(
            page.locator(`${sheet} .fr-row.is-request`),
          ).toBeVisible();
          await fits(
            page,
            info,
            sheet,
            size,
            "requests",
            `players-${at}-requests`,
          );
        }
        await close(page, sheet);

        // Ranks: the road, then (phones) Everyone and the Season.
        await page.click('.lobby-rail [data-lobby-action="ranks"]');
        const ranks = ".ranks-panel";
        await expect(page.locator(`${ranks} .rk-tier`)).toHaveCount(7);
        await expect(page.locator(`${ranks} .ui-title`)).toHaveText(
          m["players.ranks"],
        );
        await fits(
          page,
          info,
          ranks,
          size,
          "rank road",
          `players-${at}-ranks-road`,
        );
        if (size.all) {
          await page.click('[data-ui-scope="everyone"]');
          await expect(page.locator(`${ranks} .rk-pin .rk-row`)).toBeVisible();
          await fits(
            page,
            info,
            ranks,
            size,
            "leaderboard",
            `players-${at}-ranks-everyone`,
          );
          await page.click('[data-ui-scope="season"]');
          await expect(
            page.locator(`${ranks} [data-ranks-season]`),
          ).toBeVisible();
          await fits(
            page,
            info,
            ranks,
            size,
            "season",
            `players-${at}-ranks-season`,
          );
        }
        await close(page, ranks);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

for (const lang of LANGS)
  test(`Friends with nobody yet in ${lang} fits at 667x375`, async ({
    browser,
  }, info) => {
    test.setTimeout(90_000);
    const size = SIZES[0];
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: true,
      hasTouch: true,
    });
    const m = MESSAGES[lang];
    try {
      const page = await context.newPage();
      const errors = await open(page, lang, size, EMPTY);
      await page.click('.lobby-rail [data-lobby-action="friends"]');
      const sheet = ".friends-sheet";
      await expect(page.locator(`${sheet} .ui-empty b`)).toHaveText(
        m["players.friends.empty"],
      );
      await fits(
        page,
        info,
        sheet,
        size,
        "no friends",
        `players-${lang}-667x375-friends-empty`,
      );
      await page.click(".fr-add-toggle");
      await expect(page.locator("#fr-add-code")).toBeVisible();
      await fits(
        page,
        info,
        sheet,
        size,
        "add by code",
        `players-${lang}-667x375-friends-add`,
      );
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
