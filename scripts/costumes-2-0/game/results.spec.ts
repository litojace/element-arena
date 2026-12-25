/** Each costume on the results stage: a duel won and a duel lost, at a phone's
 * size, as the server ends them (scripts/results-2-0/ends.ts). */
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "@playwright/test";
import { ENDS, PHONE, playOut, settled, SIZE } from "../../results-2-0/ends";
import { COSTUMED } from "../champions";

const OUT = resolve(process.env.OUT ?? "costumes-2-0");
mkdirSync(OUT, { recursive: true });

/** Run on the harness's snapshot `s`: the player fights as this champion. */
const dressed = (id: string) =>
  `const me = s.players.find((p) => p.id === "me");
  Object.assign(me, {
    character: "${id}",
    championLooks: { "${id}": { skin: "${id}-hon-viet", stage: 3 } },
  });`;

for (const id of COSTUMED)
  for (const name of ["duel-win", "duel-loss"])
    test(`results ${id} ${name}`, async ({ browser }) => {
      const context = await browser.newContext({
        viewport: SIZE,
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      });
      const page = await context.newPage(),
        end = ENDS.find((e) => e.name === name)!;
      const errors = await playOut(page, { ...end, seats: dressed(id) }, PHONE);
      if (errors.length) console.log(`[page error] ${errors.join(" | ")}`);
      await settled(page);
      await page.screenshot({ path: join(OUT, `results-${id}-${name}.png`) });
      await context.close();
    });
