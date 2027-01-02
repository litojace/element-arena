import { expect, test, type Browser, type Page } from "@playwright/test";
import { TRAINING_STEPS } from "../../packages/shared/src/training";
import { snap } from "./helpers";
import { toTheGuestDoor } from "./new-guest";
import { ACCOUNT, XP } from "./player-level";
import { skipFilm } from "./premiere-skip";
import { alreadyTold, storyAfter, storyIs } from "./story-told";
import {
  controlOf,
  fingers,
  finished,
  lesson,
  middle,
  newAccount,
  newPlayer,
  playStep,
  startTraining,
  walkToTheSpot,
} from "./training-play";

const LAST = TRAINING_STEPS.length - 1;

// A brand-new player's whole way, from the first loading to the story's first
// page: each thing that comes up on its own comes alone and in its turn
// (docs/onboarding.md). Several features each wait for "a free Lobby"; this
// is where they meet. (The start alone: first-battle.spec.ts.)

/** What comes up by itself, or stands in its way. */
const IN_FRONT = {
  tour: ".tour-bubble",
  sheet: "[data-ui-confirm]:not([data-gift]) .ui-modal",
  // (Closed, it fades out as the next thing comes in.)
  gift: "[data-gift][data-ui-confirm] .ui-modal",
  thanks: "#reward-reveal",
  training: ".training-guide.is-on",
  results: ".rx",
  fighters: ".roster-room",
  film: ".story-comic.is-premiere",
  comic: ".story-comic:not(.is-premiere)",
};
type InFront = keyof typeof IN_FRONT;

/** Keep what is in front in each frame of the page, whenever it changes. */
const watchFront = (page: Page) =>
  page.addInitScript((IN_FRONT) => {
    const seen: string[][] = ((window as any).__front = []);
    const visible = (el: Element) =>
      el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
      el.getBoundingClientRect().width > 2;
    const look = () => {
      const now = Object.entries(IN_FRONT)
        .filter(([, at]) => [...document.querySelectorAll(at)].some(visible))
        .map(([name]) => name);
      if (now.join() !== seen.at(-1)?.join()) seen.push(now);
      requestAnimationFrame(look);
    };
    look();
  }, IN_FRONT);
const front = (page: Page) =>
  page.evaluate(() => (window as any).__front as InFront[][]);
/** One at a time, and in this order (one sheet after another counts once). */
async function expectInTurn(page: Page, order: InFront[]) {
  const seen = await front(page);
  expect(seen.filter((now) => now.length > 1)).toEqual([]);
  const turns = seen.flat();
  expect(turns.filter((name, i) => name !== turns[i - 1])).toEqual(order);
}

/** It is up, and what waits behind it still does a good while later (the
 *  film takes a moment to make). */
async function expectAlone(page: Page, name: InFront) {
  await expect(page.locator(`${IN_FRONT[name]}:visible`)).toBeVisible();
  await page.waitForTimeout(4000);
  expect((await front(page)).at(-1)).toEqual([name]);
}

const SEASON = {
  id: "2026-10",
  xp: 0,
  week: "2026-W43",
  goals: {},
  completed: [],
};
/** The account reaches `level`, as the server would say after a match. */
const reach = (page: Page, level: keyof typeof XP, matches: number) =>
  page.evaluate(
    ({ xp, matches, season }) => {
      const w = window as any;
      w.__economyPatch = { journey: { xp, recent: [], season, unlocked: [] } };
      w.__progress = { ...w.__progress, matches, wins: matches };
      w.__sock.fire("economy-changed");
      w.__sock.fire("account-changed", "account");
    },
    { xp: XP[level], matches, season: SEASON },
  );

const sheet = (page: Page) => page.locator(IN_FRONT.sheet);
const tour = (page: Page) => page.locator(IN_FRONT.tour);
const fighters = (page: Page) => page.locator(`${IN_FRONT.fighters}:visible`);

/** A small phone whose next player is new, with nothing played. */
async function phone(browser: Browser, lang: string) {
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await storyIs(page, storyAfter(0));
  await page.addInitScript((lang) => {
    localStorage.setItem("ea-locale", lang);
    (window as any).__progress = {
      matches: 0,
      wins: 0,
      fighters: {},
      achievements: [],
      season: { id: "2026-10", matches: 0, wins: 0 },
    };
  }, lang);
  await watchFront(page);
  return page;
}
/** The fighter shown is theirs. (A press in the screen's first moment is taken
 *  for a hurried one on the results: roster.ts.) */
async function pickFighter(page: Page) {
  await expect(fighters(page)).toBeVisible();
  await page.waitForTimeout(1500);
  await fighters(page).locator("[data-roster-select]").tap();
}
/** The training from the step `from`, as the player would, to its end. */
async function playTraining(page: Page, from: number) {
  await startTraining(page);
  const hand = await fingers(page);
  if (from === 0) await walkToTheSpot(page, hand);
  for (let step = Math.max(from, 1); step < LAST; step++)
    await playStep(page, hand, step);
  await expect.poll(async () => (await lesson(page))?.step).toBe(LAST);
  await hand.down(await middle(page, controlOf(1)));
  await finished(page);
  await hand.up();
}

for (const { who, lang, guest, from } of [
  // (The guest plays the whole training, the account its last step.)
  { who: "a new guest", lang: "vi", guest: true, from: 0 },
  { who: "a new account", lang: "es", guest: false, from: LAST },
])
  test(`${who} gets from the first loading to the story's first page, one thing at a time (${lang})`, async ({
    browser,
  }, info) => {
    test.setTimeout(480_000);
    const page = await phone(browser, lang),
      how = { tour: true, from };
    let errors: string[];
    if (guest) {
      await newAccount(page, how);
      const door = await toTheGuestDoor(page);
      errors = door.errors;
      await door.enter(async () => !!(await lesson(page)));
    } else errors = await newPlayer(page, how);
    try {
      await playTraining(page, from);
      await expect(page.locator(IN_FRONT.results)).toBeVisible();
      // The results let a thumb still on Attack go by (match-thumb.ts).
      await page.waitForTimeout(1500);
      await page.locator(".rx-foot .is-primary").tap();
      await pickFighter(page);
      await expect(fighters(page)).toHaveCount(0);
      if (guest) await sheet(page).locator("[data-ui-cancel]").click();
      await expect(tour(page)).toBeVisible();
      while (await tour(page).count()) {
        await page.locator("[data-tour=next]").click();
        await page.waitForTimeout(400);
      }
      for (const level of [2, 3, 4, 5, 6] as const) {
        await reach(page, level, level);
        await expect(sheet(page)).toBeVisible();
        await sheet(page).locator("[data-ui-cancel]").click();
        await expect(sheet(page)).toHaveCount(0);
      }
      await reach(page, 7, 8);
      await expect(sheet(page)).toBeVisible();
      await snap(page, info, `newcomer-${lang}-story-opens`);
      await sheet(page).locator("[data-ui-confirm-ok]").click();
      const start = page.locator('[data-premiere="start"]');
      await expect(start).toBeVisible({ timeout: 120_000 });
      await snap(page, info, `newcomer-${lang}-film-end`);
      await start.click();
      await expect(page.locator(IN_FRONT.comic)).toBeVisible({
        timeout: 30_000,
      });
      await snap(page, info, `newcomer-${lang}-first-page`);
      await expectInTurn(page, [
        "training",
        "results",
        "fighters",
        ...(guest ? (["sheet"] as const) : []),
        "tour",
        "sheet",
        "film",
        "comic",
      ]);
      expect(errors).toEqual([]);
    } finally {
      await page.context().close();
    }
  });

test("an unlock, its film, today's gift and a thank-you, all due at once, come one after another", async ({
  browser,
}, info) => {
  test.setTimeout(300_000);
  const page = await phone(browser, "en");
  await page.addInitScript((account) => {
    // (Told of all before the story, whose sheet it then is.)
    localStorage.setItem(`arena-unlocks:${account}`, "6");
    const w = window as any;
    w.__gift = {
      day: 3,
      weeks: 0,
      ownsItem: false,
      claimed: false,
      today: new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Los_Angeles",
      }).format(new Date()),
    };
    w.__founderGift = 4000;
  }, ACCOUNT);
  // (Said before newPlayer, whose skipped tour counts the film as seen.)
  await alreadyTold(page, {});
  const errors = await newPlayer(page);
  try {
    await startTraining(page);
    await page.locator("[data-training-skip]").tap();
    await page.locator("[data-ui-confirm-ok]").tap();
    await expect(fighters(page)).toBeVisible();
    // All of it falls due while they still choose.
    await reach(page, 7, 1);
    await expectAlone(page, "fighters");
    await pickFighter(page);
    await expectAlone(page, "sheet");
    await sheet(page).locator("[data-ui-confirm-ok]").click();
    await expectAlone(page, "film");
    await skipFilm(page);
    await page.locator('[data-premiere="back"]').click();
    await expectAlone(page, "gift");
    await page.locator(`${IN_FRONT.gift} [data-gift-close]`).last().click();
    await expectAlone(page, "thanks");
    await snap(page, info, "newcomer-crowded-thanks");
    await page.locator(`${IN_FRONT.thanks} button`).last().click();
    await expect(page.locator(IN_FRONT.thanks)).toHaveCount(0);
    await expectInTurn(page, [
      "training",
      "sheet",
      "fighters",
      "sheet",
      "film",
      "gift",
      "thanks",
    ]);
    expect(errors).toEqual([]);
  } finally {
    await page.context().close();
  }
});
