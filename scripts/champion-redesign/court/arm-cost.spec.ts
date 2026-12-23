/**
 * What six fighters cost with their arms as the trial rests them, beside 2.0
 * as it is and today's champions, in turn, on High and on Low, bare and in
 * Goldmend: <OUT>/arm-cost.json.
 *
 *   OUT=/tmp/arms npx playwright test --config scripts/champion-redesign/court/playwright.config.ts arm-cost
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "@playwright/test";
import { trialCast } from "../../../apps/client/src/champion-redesign/plush/arm-trial";
import { withFight } from "./arena-page";
import { measureCrops } from "./crops";
import { ARM_COST, looksOf, nameOf } from "./fights";
import { frameCost } from "./frame-cost";

const OUT = resolve(process.env.OUT ?? "arm-trial");
const ROUNDS = Number(process.env.ROUNDS) || 4;
const LEVELS = ["high", "low"] as const;
mkdirSync(OUT, { recursive: true });

test("arm cost", async ({ browser }) => {
  test.setTimeout(ARM_COST.length * LEVELS.length * ROUNDS * 3 * 60_000);
  const rows: object[] = [];
  const looks = ARM_COST.flatMap(looksOf);
  const casts = [
    { version: "today", cast: null, crops: {} },
    {
      version: "2.0 now",
      cast: "polished",
      crops: await measureCrops(browser, looks),
    },
    {
      version: "own arms",
      cast: "arms-own",
      crops: await measureCrops(browser, looks, trialCast("own")),
    },
  ] as const;
  for (const fight of ARM_COST)
    for (const graphics of LEVELS)
      for (let round = 0; round < ROUNDS; round++)
        // Each goes first in turn: a machine that warms up favors none.
        for (let i = 0; i < casts.length; i++) {
          const { version, cast, crops } = casts[(i + round) % casts.length];
          await withFight(
            browser,
            fight,
            cast,
            async (page) => {
              const cost = await frameCost(page);
              const fighters = await page.evaluate(
                () => (window as any).__arena.players.length,
              );
              rows.push({
                fight: nameOf(fight),
                graphics,
                version,
                round,
                fighters,
                ...cost,
              });
            },
            { crops, graphics },
          );
          console.log(JSON.stringify(rows.at(-1)));
          writeFileSync(
            join(OUT, "arm-cost.json"),
            JSON.stringify(rows, null, 2),
          );
        }
});
