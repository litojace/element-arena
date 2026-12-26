/**
 * The redesigned champions in the running game, in a duel and a 2v2 on a pale
 * court and a dark one, at a phone's size, beside today's in the same fight.
 *
 * "pictures" steps the page's clock, so both casts are caught at the same
 * moments: <OUT>/<court>-<mode>-<version>-<n>.png. "cost" lets the fight run
 * and writes what a frame costs, today and new in turn: <OUT>/cost.json. This
 * machine draws on its CPU, so read the two beside each other, never as a
 * phone's frame rate. "cost goldmend" dresses everyone in it
 * (cost-goldmend.json).
 *
 *   OUT=/tmp/fights npx playwright test --config scripts/champion-redesign/court/playwright.config.ts [-g pictures|cost]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "@playwright/test";
import { withFight } from "./arena-page";
import { measureCrops } from "./crops";
import { frameCost } from "./frame-cost";
import { FIGHTS, GOLDMEND, looksOf, nameOf, SKINNED, VERSIONS } from "./fights";

const OUT = resolve(process.env.OUT ?? "court-fights");
const FPS = 30;
/** Walking, basic attacks, skills and ultimates, then the winner (frames). */
const MOMENTS = [24, 50, 78, 150, 194, 202, 210];
const WON_AT = 180;
/** Each cast is measured this often, in turn, for this long. */
const ROUNDS = Number(process.env.ROUNDS) || 4;
mkdirSync(OUT, { recursive: true });

for (const fight of [...FIGHTS, SKINNED, ...GOLDMEND])
  for (const [version, cast] of Object.entries(VERSIONS))
    test(`pictures ${nameOf(fight)} ${version}`, async ({ browser }) => {
      await withFight(
        browser,
        fight,
        cast,
        async (page) => {
          const step = async () => {
            await page.evaluate(() => (window as any).__tick());
            await page.clock.runFor(1000 / FPS);
          };
          await step();
          // The fighters' art loads in real time.
          await page.waitForTimeout(2500);
          await page.clock.pauseAt(
            (await page.evaluate(() => Date.now())) + 1000,
          );
          for (let f = 1; f <= MOMENTS.at(-1)!; f++) {
            if (f === WON_AT)
              await page.evaluate(() => (window as any).__win());
            await step();
            const shot = MOMENTS.indexOf(f);
            if (shot >= 0)
              await page.screenshot({
                path: join(OUT, `${nameOf(fight)}-${version}-${shot}.png`),
              });
          }
        },
        {
          // As the game crops its own: whole-canvas art is still loading
          // its light layers when the pictures are taken.
          crops: await measureCrops(browser, looksOf(fight)),
          prepare: (page) => page.clock.install(),
        },
      );
    });

for (const [label, fights] of [
  ["cost", FIGHTS],
  ["cost goldmend", GOLDMEND],
] as const)
  test(label, async ({ browser }) => {
    test.setTimeout(fights.length * ROUNDS * 2 * 60_000);
    const rows: object[] = [];
    const crops = await measureCrops(browser, fights.flatMap(looksOf));
    for (const fight of fights)
      for (let round = 0; round < ROUNDS; round++)
        // Each goes first in turn: a machine that warms up favors neither.
        for (const [version, cast] of round % 2
          ? Object.entries(VERSIONS).reverse()
          : Object.entries(VERSIONS))
          await withFight(
            browser,
            fight,
            cast,
            async (page) => {
              const cost = await frameCost(page);
              const result = {
                fight: nameOf(fight),
                version,
                round,
                ...cost,
              };
              rows.push(result);
              console.log(JSON.stringify(result));
              writeFileSync(
                join(OUT, `${label.replace(" ", "-")}.json`),
                JSON.stringify(rows, null, 2),
              );
            },
            { crops },
          );
  });
