/**
 * How often fighters turn in a fight, as drawn, and a film of it
 * (README.md beside this file). The game's server runs in the page on
 * Playwright's clock, its chance seeded, so two builds play the same fight.
 */
import { test } from "@playwright/test";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { exposeBattleGame, openHub } from "../../tests/visual/helpers";
import { pauseClock } from "../../tests/visual/paused-clock";
import { film, label } from "./film";
import { openFight } from "./fight";
import { FPS, OPTIONS as o, VIEW } from "./options";
import { goRound, runAndCast, runAway, toAndFro } from "./thumbs";
import { turnsOf, type Drawn } from "./turns";

/** Radians a second: about once round a foe 190 units away in 5 s. */
const ROUND = 1.3;

test("facing clip", async ({ browser }) => {
  test.setTimeout(900_000);
  const context = await browser.newContext({
    viewport: VIEW,
    deviceScaleFactor: o.scale,
    isMobile: true,
    hasTouch: true,
    reducedMotion: o.reducedMotion ? "reduce" : "no-preference",
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
  await page.addInitScript((graphics) => {
    localStorage.setItem("ea-graphics", graphics);
    let s = 0x5eed;
    Math.random = () =>
      (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  }, o.graphics);
  await page.clock.install();
  await exposeBattleGame(page, "__battle");
  await openHub(page);
  await openFight(page, o);
  // The fighters' art loads; then only our steps move the clock.
  await page.waitForTimeout(o.skins.length ? 6000 : 1500);
  await pauseClock(page);
  for (let i = 0; i < 40; i++) await page.clock.runFor(1000 / FPS);
  await page.waitForTimeout(1500);
  await page.evaluate(() => (window as any).__begin());
  const thumbs =
    o.who === "person" || o.who === "run"
      ? await toAndFro(page, o.who === "run")
      : o.who === "flee"
        ? await runAway(page, o.tap)
        : o.who === "cast"
          ? await runAndCast(page)
          : o.who === "circle"
            ? await goRound(page, ROUND)
            : undefined;

  const frames = join(o.out, `${o.name}-frames`);
  rmSync(frames, { recursive: true, force: true });
  mkdirSync(frames, { recursive: true });
  const drawn: Drawn[][] = [];
  for (let f = 0; f < o.seconds * FPS; f++) {
    await thumbs?.(f);
    // (Whole milliseconds that keep to the frames' own times: the clock takes
    // no others.)
    await page.clock.runFor(
      Math.round(((f + 1) * 1000) / FPS) - Math.round((f * 1000) / FPS),
    );
    drawn.push(await page.evaluate(() => (window as any).__drawn()));
    if (o.film)
      await page.screenshot({
        path: join(frames, `${String(f).padStart(4, "0")}.jpg`),
        animations: "allow",
        type: "jpeg",
        quality: 95,
      });
  }
  const counts = turnsOf(drawn, FPS);
  writeFileSync(
    join(o.out, `${o.name}.json`),
    JSON.stringify({ ...o, counts, drawn }),
  );
  console.log(JSON.stringify({ NAME: o.name, counts }));
  if (o.film) film(frames, join(o.out, `${o.name}.mp4`));
  else rmSync(frames, { recursive: true, force: true });
  if (o.label) await label(browser, o.label, join(o.out, `${o.name}.png`));
  await context.close();
});
