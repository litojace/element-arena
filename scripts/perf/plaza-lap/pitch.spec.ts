/** The page thread's work at the ball pitch, with its bots and without. */
import { test } from "@playwright/test";
import { measured } from "./measured";
import { standAt, wander } from "./runner";

const SECONDS = Number(process.env.SECONDS ?? 15);

for (const time of ["day", "night"] as const)
  for (const pitch of ["busy", "empty"])
    test(`pitch, ${time}, ${pitch}`, ({ browser }) =>
      measured(browser, {
        label: { pitch },
        time,
        setUp: async (page) => {
          if (pitch === "empty")
            await page.evaluate(() => {
              for (const copy of (window as any).__plazaWorld.copies.values())
                copy.bots = [];
            });
          await standAt(page, 2280, 900);
        },
        run: (page) => wander(page, SECONDS),
      }));
