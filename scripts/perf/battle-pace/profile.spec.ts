/**
 * Which of our functions a frame's time goes to: the same fight stepped on a
 * stopped clock under the browser's profiler, a function's own time and what
 * it calls, in ms a frame.
 */
import { test } from "@playwright/test";
import { openHub, skipTour } from "../../../tests/visual/helpers";
import {
  replayPage,
  settleFight,
  startFight,
  stepFight,
} from "../../../tests/visual/replayed-fight";
import { profiled, spentBy } from "./profile-tree";
import { FIGHT, PLAY_SECONDS, record } from "./settings";

test("profile", async ({ browser }) => {
  const page = await replayPage(browser, FIGHT.level, { perf: true });
  await page.clock.install();
  await skipTour(page);
  await openHub(page);
  await startFight(page, FIGHT);
  await settleFight(page);
  // Every skill once first, so the profile sees code already warm.
  await stepFight(page, 60);
  const drawn = () =>
    page.evaluate(() => (window as any).__battle.loop.frame as number);
  const cdp = await page.context().newCDPSession(page);
  const from = await drawn(),
    profile = await profiled(cdp, () => stepFight(page, PLAY_SECONDS * 30)),
    frames = (await drawn()) - from;
  const fought = await page.evaluate(() => (window as any).__fought);
  record({ ...spentBy(profile, frames), frames, fought });
});
