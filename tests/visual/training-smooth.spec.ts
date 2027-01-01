import { expect, test } from "@playwright/test";
import { TRAINING_STEPS } from "../../packages/shared/src/training";
import {
  artLooksOver,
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
  hostTraining,
  middle,
  newPlayer,
  pressStep,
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
  await hostTraining(page);
  await page.locator("#lobby-play").tap();
  await startTraining(page);
  await artLooksOver(page);
  await cacheAsPlayersHave(page);
  await countTextures(page);

  const hand = await fingers(page);
  await walkToTheSpot(page, hand);
  for (let step = 1; step < LAST; step++) {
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
    await pressStep(page, hand, step);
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
      fetched: made.fetched.filter(ownFile),
      decodes: made.decodes,
      sheets: made.sheets,
    },
    `made by: ${made.from.join(" | ")}`,
  ).toEqual({ textures: [], reads: [], fetched: [], decodes: 0, sheets: 0 });
  await context.close();
});
