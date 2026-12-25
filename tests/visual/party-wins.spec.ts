import { expect, test, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import {
  PARTY_WIN_OUTCOMES,
  type PartyWinOutcome,
} from "../../packages/shared/src/party-wins";
import {
  createRoom,
  openHub,
  openLobby,
  openPlayPanel,
  pushUntilBattle,
  settle,
  skipTour,
  snap,
} from "./helpers";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";
import { shopServer } from "./shop-server";
import { expectMarksWhole } from "./marks-cut";
import { colorOf, tokenColors } from "./css-color";

// Winning with friends (docs/party-wins.md): the card on Missions, the
// results' line for each answer the server can give, and a prize handed over
// on the reward reveal, in the six languages.
const LANGS: Locale[] = ["en", "vi", "es", "zh-Hans", "ja", "ko"];
const SMALL = { width: 667, height: 375 };
const PROGRESS = {
  wonToday: false,
  days: 3,
  bosses: ["grumblecrag", "tidewyrm"],
  floor: 4,
  friends: 1,
};

async function open(page: Page, lang: Locale, party: object) {
  await skipTour(page);
  await page.addInitScript(
    ({ lang, party }) => {
      localStorage.setItem("ea-locale", lang);
      (window as any).__party = party;
    },
    { lang, party },
  );
}
/** Words that run out of their own box, inside `root`. */
const cut = (page: Page, root: string) =>
  page.evaluate(
    (root) =>
      [...document.querySelectorAll<HTMLElement>(`${root} *`)]
        .filter(
          (e) =>
            e.textContent!.trim() &&
            !e.classList.contains("sr-only") &&
            e.clientWidth > 0 &&
            e.scrollWidth > e.clientWidth + 1,
        )
        .map((e) => e.textContent!.trim()),
    root,
  );

/** The results say what a win with friends paid, or why it paid nothing. */
async function expectSaid(page: Page, lang: Locale, outcome: PartyWinOutcome) {
  const said = MESSAGES[lang][`party.note.${outcome}`].replace("{n}", "60"),
    note = page.locator("#arena-overlay .rx-note p");
  // In sight without scrolling (its last two words never part).
  await expect
    .poll(async () => (await note.innerText()).replace(/\u00a0/g, " "))
    .toBe(said);
  await expect(note).toBeInViewport({ ratio: 1 });
  await expect(
    page.locator("#arena-overlay .rx-reward.is-coins", { hasText: "60" }),
  ).toHaveCount(outcome === "paid" ? 1 : 0);
}

const DAY = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Los_Angeles",
}).format(new Date());
/** Today's gift, taken, and a few missions: the sheet as players see it. */
const fullSheet = (page: Page) =>
  page.addInitScript((day) => {
    const w = window as any;
    w.__gift = { today: day, day: 3, claimed: true, weeks: 0, ownsItem: false };
    w.__missions = [
      ["play-2", "easy", "Play 2 matches", 2, 2, 40, true],
      ["raid-play-1", "easy", "Finish a raid, win or lose", 0, 1, 40, false],
      ["raid-solo-p2", "hard", "Clear 2 raids with no downs", 0, 2, 120, false],
    ].map(([id, tier, text, progress, target, coins, done], slot) => ({
      ...{ day, slot, id, tier, text, progress, target, coins, done },
    }));
  }, DAY);

async function missions(page: Page) {
  await openLobby(page);
  await page.waitForTimeout(600);
  await page.click('.lobby-rail [data-lobby-action="missions"]');
  await expect(page.locator(".party-card")).toBeVisible();
  await settle(page);
}

for (const lang of LANGS)
  test(`the card on Missions fits in ${lang}`, async ({ browser }, info) => {
    const context = await browser.newContext({
      viewport: SMALL,
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await open(page, lang, PROGRESS);
      await shopServer(page, { balance: 900 });
      await missions(page);
      const m = MESSAGES[lang];
      const card = page.locator(".party-card");
      await expect(card).toContainText(m["party.card.today"]);
      await expect(card.locator(".party-card-text .ui-price")).toContainText(
        "60",
      );
      // The nearest reward: 3 of 7 days, over 2 of 7 bosses.
      await expect(card.locator(".party-next .ui-num")).toHaveText("3/7");
      expect(await layoutProblems(page, { phone: true })).toEqual([]);
      await expectMarksWhole(page, ".party-card");
      expect(await cut(page, ".party-card")).toEqual([]);
      await snap(page, info, `party-card-${lang}`);
      await card.locator("[data-party-rewards]").click();
      // The next one heads the list; the six others are under it.
      await expect(card.locator(".party-reward")).toHaveCount(6);
      await expect(card.locator(".party-reward.is-done")).toHaveCount(1);
      const token = await tokenColors(page, [
        "--r-rare",
        "--r-epic",
        "--tx-ok",
      ]);
      const done = ".party-reward.is-done";
      for (const [selector, color] of [
        [".party-next .party-reward-name", token["--r-epic"]],
        [".party-next .party-reward-name svg", token["--r-epic"]],
        [`${done} .party-reward-name`, token["--r-rare"]],
        [`${done} .ui-num`, token["--tx-ok"]],
        [`${done} .party-reward-count svg`, token["--tx-ok"]],
      ] as const)
        expect(await colorOf(page, selector), selector).toEqual(color);
      await card.locator(".party-rewards").scrollIntoViewIfNeeded();
      expect(await cut(page, ".party-card")).toEqual([]);
      await expectMarksWhole(page, ".party-card");
      await snap(page, info, `party-card-open-${lang}`);
    } finally {
      await context.close();
    }
  });

for (const size of [
  { width: 844, height: 390, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
])
  test(`the card once won today, ${size.width}x${size.height}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await open(page, "en", { ...PROGRESS, wonToday: true, days: 6 });
      await fullSheet(page);
      await shopServer(page, { balance: 900 });
      await missions(page);
      const inset = size.island ? ISLAND : undefined;
      if (inset) await setInsets(page, inset);
      await expect(page.locator(".party-card.is-done")).toContainText(
        MESSAGES.en["party.card.done"],
      );
      expect(await layoutProblems(page, { phone: size.phone, inset })).toEqual(
        [],
      );
      await snap(page, info, `party-card-done-${size.width}`);
      // Its button opens Raids with a party.
      await page.click("[data-party-play]");
      await expect(page.locator(".rh-room, .rh-stage").first()).toBeVisible();
    } finally {
      await context.close();
    }
  });

for (const lang of LANGS)
  test(`the results say what a win with friends paid, in ${lang}`, async ({
    browser,
  }, info) => {
    test.setTimeout(240_000);
    const context = await browser.newContext({
      viewport: SMALL,
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await open(page, lang, PROGRESS);
      const errors = await openHub(page);
      await page.evaluate(() =>
        (window as any).__room("raid", { boss: "gloomshade" }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      const answer = (outcome: string, prizes: object = {}) =>
        page.evaluate(
          ({ outcome, prizes }) => {
            const w = window as any;
            const r = w.__snap.raid;
            w.__snap.phase = "finished";
            r.result = "victory";
            r.rewardStatus = "saved";
            r.partyWin = Object.fromEntries(
              w.__snap.players.map((p: { id: string }) => [
                p.id,
                {
                  outcome,
                  coins: outcome === "paid" ? 60 : 0,
                  titles: [],
                  items: [],
                  ...prizes,
                },
              ]),
            );
            w.__push();
          },
          { outcome, prizes },
        );
      for (const outcome of PARTY_WIN_OUTCOMES) {
        await answer(outcome);
        await expectSaid(page, lang, outcome);
        await settle(page);
        expect(await cut(page, ".rx-note, .rx-reward"), outcome).toEqual([]);
        await expectMarksWhole(page, `party note ${lang} ${outcome}`);
        await snap(page, info, `party-note-${lang}-${outcome}`);
      }
      // A title unlocked with the win turns over on its own card.
      await answer("paid", { titles: ["Better Together"] });
      const reveal = page.locator("#reward-reveal");
      await expect(reveal).toBeVisible({ timeout: 8000 });
      await expect(reveal.locator(".reveal-name")).toHaveText(
        MESSAGES[lang]["shop.title.better-together"],
      );
      await page.waitForTimeout(900);
      await snap(page, info, `party-prize-${lang}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

for (const lang of ["en", "es", "vi"] as Locale[])
  test(`a climb's results say what the win with a friend paid in ${lang}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await open(page, lang, PROGRESS);
      const errors = await openHub(page);
      await page.evaluate(() =>
        (window as any).__room("spire", { floor: 10, stage: "finished" }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      for (const outcome of ["paid", "no-friend"] as const) {
        await page.evaluate((outcome) => {
          const w = window as any;
          w.__snap.raid.partyWin = Object.fromEntries(
            w.__snap.players.map((p: { id: string }) => [
              p.id,
              {
                outcome,
                coins: outcome === "paid" ? 60 : 0,
                titles: [],
                items: [],
              },
            ]),
          );
          w.__push();
        }, outcome);
        await expectSaid(page, lang, outcome);
        await settle(page);
        expect(await cut(page, ".rx-note, .rx-reward"), outcome).toEqual([]);
        await expectMarksWhole(page, `climb's party note ${lang} ${outcome}`);
        await snap(page, info, `party-note-spire-${lang}-${outcome}`);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
