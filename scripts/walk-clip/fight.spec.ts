/** Champions running in a real fight, filmed from the game: README.md beside
 *  this file. (Who, where and with what: scripts/facing-clip/options.ts.) */
import { test } from "@playwright/test";
import { exposeBattleGame, openHub } from "../../tests/visual/helpers";
import { pauseClock } from "../../tests/visual/paused-clock";
import { openFight } from "../facing-clip/fight";
import { OPTIONS } from "../facing-clip/options";
import { goRound, runAway, toAndFro } from "../facing-clip/thumbs";
import { film, keepNumbers, NAME, phone, stepOf, watch } from "./films";

test("a fight", async ({ browser }) => {
  const context = await phone(browser),
    page = await context.newPage();
  page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
  await page.addInitScript((graphics) => {
    localStorage.setItem("ea-graphics", graphics);
    let s = 0x5eed;
    Math.random = () =>
      (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  }, OPTIONS.graphics);
  await page.clock.install();
  await exposeBattleGame(page, "__battle");
  await openHub(page);
  await openFight(page, OPTIONS);
  // The fighters' art loads; then only our steps move the clock.
  await page.waitForTimeout(OPTIONS.skins.length ? 6000 : 2500);
  await pauseClock(page);
  for (let i = 0; i < 80; i++) await page.clock.runFor(stepOf(i));
  await page.waitForTimeout(1500);
  await page.evaluate(() => (window as any).__begin());
  await watch(page);
  const thumbs =
    OPTIONS.who === "flee"
      ? await runAway(page, OPTIONS.tap)
      : OPTIONS.who === "circle"
        ? await goRound(page, 1.3)
        : OPTIONS.who === "person" || OPTIONS.who === "run"
          ? await toAndFro(page, OPTIONS.who === "run")
          : undefined;
  await film(page, NAME, async (f) => {
    await thumbs?.(f);
    await page.clock.runFor(stepOf(f));
  });
  await keepNumbers(page, NAME);
  await context.close();
});
