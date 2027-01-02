import { expect, test, type Page } from "@playwright/test";
import { CHARACTERS } from "../../packages/shared/src/index";
import {
  TRAINING_FIGHTER,
  TRAINING_STEPS,
  trainingAction,
} from "../../packages/shared/src/training";
import {
  artLooksOver,
  BETWEEN,
  cacheAsPlayersHave,
  countTextures,
  instrument,
  label,
  ownFile,
} from "./made-in-fight";
import {
  controlOf,
  fingers,
  finished,
  lesson,
  middle,
  newPlayer,
  orbStep,
  playStep,
  startTraining,
  untilStop,
  walkToTheSpot,
} from "./training-play";

/*
 * The training match is a player's first minute, on whatever phone they
 * have: nothing of it is made or loaded once it runs (docs/match-preload.md),
 * and its guide is laid out only when a step changes, never every frame.
 */
const LAST = TRAINING_STEPS.length - 1;
/** How long a stopped step is watched (ms). */
const STILL_MS = 1000;
/** No skill tile has come for this long: those on their way are in (ms). */
const LANDED_MS = 1500;

/**
 * The few skill tiles already on their way as the match began are in
 * (docs/skill-tiles.md, "Downloaded early, decoded when shown"); no others
 * come until it is over.
 */
const tilesLanded = (page: Page) =>
  page.waitForFunction((quiet) => {
    const last = Math.max(
      0,
      ...performance
        .getEntriesByType("resource")
        .filter(({ name }) => /\/tile-[\w-]+\.webp$/.test(name))
        .map((e) => (e as PerformanceResourceTiming).responseEnd),
    );
    return performance.now() - last > quiet;
  }, LANDED_MS);

/**
 * What is fetched once the match is over is marked BETWEEN: the rest of the
 * skill tiles come on from there (app/between-matches.ts).
 */
const markTheEnd = (page: Page) =>
  page.evaluate(() => {
    const w = window as any,
      { arena } = w.__rooms,
      { snapshot } = arena;
    arena.snapshot = function (...args: unknown[]) {
      // (Before the game hears of it.)
      if (this.phase === "finished") w.__stairs ??= { from: performance.now() };
      return snapshot.apply(this, args);
    };
  });

test("nothing is made or fetched during the training, and a stopped step rests", async ({
  browser,
}) => {
  test.setTimeout(240_000);
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    // Layout reads made by the training's own code (by its files).
    const w = window as any;
    w.__guideReads = 0;
    const box = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function () {
      if (/\/src\/training\//.test(new Error().stack ?? "")) w.__guideReads++;
      return box.call(this);
    };
  });
  await instrument(page);
  await newPlayer(page);
  await startTraining(page);
  await artLooksOver(page);
  await tilesLanded(page);
  await cacheAsPlayersHave(page);
  await countTextures(page);
  await markTheEnd(page);

  const hand = await fingers(page);
  await walkToTheSpot(page, hand);
  for (let step = 1; step < LAST; step++) {
    // (The second orb stops nothing: a walk moves what the guide points at.)
    if (orbStep(step) && !trainingAction(step)) {
      await playStep(page, hand, step);
      continue;
    }
    await untilStop(page, step);
    const reads = await page.evaluate(async (ms) => {
      const w = window as any;
      await new Promise((r) => setTimeout(r, 300));
      const before = w.__guideReads;
      await new Promise((r) => setTimeout(r, ms));
      return [before, w.__guideReads - before];
    }, STILL_MS);
    expect(reads[0], "the guide does measure its control").toBeGreaterThan(0);
    expect(reads[1], `layout reads while step ${step} waits`).toBe(0);
    await playStep(page, hand, step);
  }
  await hand.down(await middle(page, controlOf(1)));
  await finished(page);
  const made = await page.evaluate(() => {
    const w = window as any;
    w.__live = false;
    return w.__made;
  });
  await hand.up();
  expect(
    {
      textures: made.textures.filter((k: string) => !label(k)),
      reads: made.reads,
      fetched: made.fetched
        .filter(ownFile)
        .filter((url: string) => !url.endsWith(BETWEEN)),
      decodes: made.decodes,
      sheets: made.sheets,
    },
    `made by: ${made.from.join(" | ")}`,
  ).toEqual({ textures: [], reads: [], fetched: [], decodes: 0, sheets: 0 });
  await context.close();
});

test("the lesson waits for the pictures on its own buttons", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  const { basic, skills } = CHARACTERS[TRAINING_FIGHTER],
    own = [basic, ...skills].map(({ id }) => `/tile-${id}.webp`);
  // None is here as the training opens: they take as long as the test likes.
  let come = () => {};
  const allowed = new Promise<void>((resolve) => (come = resolve));
  await page.route(
    // (The picture itself, not the dev server's module of its address.)
    (url) => own.some((tile) => url.href.endsWith(tile)),
    async (route) => {
      await allowed;
      await route.continue();
    },
  );
  /** Those that came whole. */
  const here = () =>
    page.evaluate(
      (own) =>
        own.filter((tile) =>
          performance
            .getEntriesByType("resource")
            .some(
              (e) =>
                e.name.endsWith(tile) &&
                (e as PerformanceResourceTiming).responseStatus === 200,
            ),
        ),
      own,
    );
  // (The loading curtain stays up meanwhile, and so does this.)
  const opened = newPlayer(page);
  // (Nobody answers while the page itself is on its way.)
  const held = () =>
    lesson(page).then(
      (now) => now?.held,
      () => undefined,
    );
  await expect.poll(held, { timeout: 60_000 }).toBe(true);
  // Longer than all else takes to load: still waiting, for these alone.
  await page.waitForTimeout(8_000);
  expect(await held()).toBe(true);
  expect(await here()).toEqual([]);
  come();
  await opened;
  await startTraining(page);
  expect(await here()).toEqual(own);
  await context.close();
});
