import { expect, test, type Browser, type Page } from "@playwright/test";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { TRAINING_STEPS } from "../../packages/shared/src/training";
import { pushUntilBattle, resultsTakePresses, settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { toTheGuestDoor } from "./new-guest";
import { ACCOUNT, XP } from "./player-level";
import { skipComic, skipFilm } from "./premiere-skip";
import { finish, tell, won } from "./story-from-map";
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

// A brand-new player's first evening, from the first loading through their
// first win and the story's first stage to the Lobby again: each thing that
// comes up on its own comes alone and in its turn (docs/onboarding.md). Several features each wait for "a free Lobby"; this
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

/** Keep what is in front in each frame of the page, whenever it changes, and
 *  each toast said over it. */
const watchFront = (page: Page) =>
  page.addInitScript((IN_FRONT) => {
    const seen: string[][] = ((window as any).__front = []);
    const over: Set<string> = ((window as any).__toastOver = new Set<string>());
    const visible = (el: Element) =>
      el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
      el.getBoundingClientRect().width > 2;
    const look = () => {
      const now = Object.entries(IN_FRONT)
        .filter(([, at]) => [...document.querySelectorAll(at)].some(visible))
        .map(([name]) => name);
      if (now.join() !== seen.at(-1)?.join()) seen.push(now);
      const toast = document.querySelector("#toast.show");
      if (toast && now.some((name) => name !== "results"))
        over.add(`${toast.textContent} (over the ${now})`);
      requestAnimationFrame(look);
    };
    look();
  }, IN_FRONT);
const front = (page: Page) =>
  page.evaluate(() => (window as any).__front as InFront[][]);
/** On a slow machine: the match's graphics went down a level. */
const SLOWED = Object.values(MESSAGES).map(
  (words) => words["settings.graphics.lowered.battle"],
);
/** The toasts that lay over something of IN_FRONT (a match's own results,
 *  where its news belongs, aside). The machine's own pace says nothing here. */
const toastsOver = async (page: Page) =>
  (
    await page.evaluate(() => [...((window as any).__toastOver as Set<string>)])
  ).filter((said) => !SLOWED.some((slowed) => said.startsWith(slowed)));
/** One at a time, and in this order (one sheet after another counts once). */
async function expectInTurn(page: Page, order: InFront[]) {
  const seen = await front(page);
  expect(seen.filter((now) => now.length > 1)).toEqual([]);
  expect(await toastsOver(page)).toEqual([]);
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

/** The game's next room is a match of its own, opened by `asked`. */
const roomFor = (page: Page, asked: "bot-match" | "story-stage") =>
  page.evaluate((asked) => {
    const w = window as any;
    w.__room(
      "pvp",
      asked === "bot-match"
        ? { mode: "duel", phase: "playing" }
        : { mode: "ffa", phase: "playing" },
    );
    if (asked === "bot-match") w.__snap.vsBot = "easy";
    const reply = w.__reply;
    w.__reply = (ev: string, data: any) => {
      if (ev !== asked) return reply(ev, data);
      if (ev === "story-stage")
        w.__snap.story = { stageId: data.stageId, encore: false };
      return { ok: true, id: "me", token: "t", code: w.__snap.code };
    };
  }, asked);

/** PLAY, a bot match won there, and back to the Lobby at `level`. */
async function winBotMatch(page: Page, level: keyof typeof XP) {
  await roomFor(page, "bot-match");
  await page.locator("#lobby-play").click();
  await pushUntilBattle(page);
  await reach(page, level, 2);
  await finish(page);
  await resultsTakePresses(page);
  await page.locator("#return").click();
}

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
  { who: "a new guest", lang: "vi" as const, guest: true, from: 0 },
  { who: "a new account", lang: "es" as const, guest: false, from: LAST },
])
  test(`${who}'s first evening, from the first loading through the story's first stage, one thing at a time (${lang})`, async ({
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
      // The tour was this visit's lesson; their first win comes next, and
      // the story's film behind it.
      await page.waitForTimeout(3000);
      await winBotMatch(page, 2);
      await expect(sheet(page).locator(".ui-title")).toHaveText(
        MESSAGES[lang]["lobby.unlock.titleOne"].replace(
          "{name}",
          MESSAGES[lang]["lobby.unlock.raids.name"],
        ),
      );
      await sheet(page).locator("[data-ui-cancel]").click();
      const start = page.locator('[data-premiere="start"]');
      await expect(start).toBeVisible({ timeout: 120_000 });
      await snap(page, info, `newcomer-${lang}-film-end`);
      await start.click();
      await expect(page.locator(IN_FRONT.comic)).toBeVisible({
        timeout: 30_000,
      });
      await snap(page, info, `newcomer-${lang}-first-page`);
      await skipComic(page);
      // The first stage, won, with all a first chapter's levels; then out.
      const map = page.locator(".wm-screen");
      await roomFor(page, "story-stage");
      await map.locator("[data-wm-play]").click();
      await expect(map).toHaveCount(0);
      await pushUntilBattle(page);
      await reach(page, 6, 3);
      await finish(page);
      await page.evaluate((state) => {
        (window as any).__story = state;
      }, storyAfter(1));
      await tell(page, won("c1-t1", "saved"));
      await resultsTakePresses(page);
      await page.locator("#story-continue").click();
      await expect(map.locator('[data-wm-place="trail"]')).toBeVisible();
      await page.waitForTimeout(2000);
      await map.locator("[data-wm-back]").click();
      await map.locator("[data-wm-leave]").click();
      await expect(sheet(page).locator(".unlock-list li")).toHaveCount(4);
      await settle(page);
      await expectMarksWhole(page, `the first evening's sheet ${lang}`);
      await snap(page, info, `newcomer-${lang}-opened`);
      await sheet(page).locator("[data-ui-confirm-ok]").click();
      await expect(sheet(page)).toHaveCount(0);
      // And Getting started points at what is left.
      await page.locator("#lobby-guide").click();
      const steps = page.locator("[data-guide] .guide-step");
      await expect(steps.nth(0)).toHaveClass(/is-done/);
      await expect(steps.nth(1)).toHaveClass(/is-done/);
      await expect(steps.nth(2)).toHaveClass(/is-next/);
      await settle(page);
      await expectMarksWhole(page, `Getting started ${lang}`);
      await snap(page, info, `newcomer-${lang}-guide`);
      await expectInTurn(page, [
        "training",
        "results",
        "fighters",
        ...(guest ? (["sheet"] as const) : []),
        "tour",
        "results",
        "sheet",
        "film",
        "comic",
        "results",
        "sheet",
      ]);
      expect(errors).toEqual([]);
    } finally {
      await page.context().close();
    }
  });

test("an unlock, today's gift and a thank-you, all due behind the training, come one after another, and the film on the next visit", async ({
  browser,
}, info) => {
  test.setTimeout(300_000);
  const page = await phone(browser, "en");
  await page.addInitScript((account) => {
    localStorage.setItem(`arena-unlocks:${account}`, "2");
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
    await reach(page, 6, 1);
    await expectAlone(page, "fighters");
    await pickFighter(page);
    await expectAlone(page, "sheet");
    await sheet(page).locator("[data-ui-confirm-ok]").click();
    await expectAlone(page, "gift");
    await page.locator(`${IN_FRONT.gift} [data-gift-close]`).last().click();
    await expectAlone(page, "thanks");
    await snap(page, info, "newcomer-crowded-thanks");
    await page.locator(`${IN_FRONT.thanks} button`).last().click();
    await expect(page.locator(IN_FRONT.thanks)).toHaveCount(0);
    await page.waitForTimeout(4000);
    expect((await front(page)).at(-1)).toEqual([]);
    // To the Plaza and back: a visit with nothing to learn in it.
    for (const scene of ["plaza", "lobby"]) {
      await page.locator(`#hub-scenes [data-hub-scene="${scene}"]`).click();
      await expect(page.locator("#lobby-play")).toHaveCount(
        scene === "lobby" ? 1 : 0,
        { timeout: 30_000 },
      );
    }
    await expectAlone(page, "film");
    await skipFilm(page);
    await page.locator('[data-premiere="back"]').click();
    await expect(page.locator(IN_FRONT.film)).toHaveCount(0);
    await expectInTurn(page, [
      "training",
      "sheet",
      "fighters",
      "sheet",
      "gift",
      "thanks",
      "film",
    ]);
    expect(errors).toEqual([]);
  } finally {
    await page.context().close();
  }
});
