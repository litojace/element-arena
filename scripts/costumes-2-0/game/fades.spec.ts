/**
 * The costumes as they fade: standing whole beside half faded, lights
 * included, on a pale floor and a dark one ("fade"), and their champion's own
 * victory in a match, frame by frame ("victory": Shadopus's vanishes and comes
 * back).
 *
 *   CHAMPIONS=shadopus OUT=<folder> npx playwright test \
 *     --config scripts/costumes-2-0/game/playwright.config.ts -g "fade |victory "
 */
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "@playwright/test";
import { showAskedCast } from "../../../tests/visual/cast";
import { withFight } from "../../champion-redesign/court/arena-page";
import { COLLECTION, COSTUMED, costumeOf } from "../champions";
import { onFixedClock } from "./fixed-clock";
import { ask, cropsOf } from "./versions";

const OUT = resolve(process.env.OUT ?? "costumes-2-0");
mkdirSync(OUT, { recursive: true });
const FLOORS = { pale: 0xc9d6e4, dark: 0x3a3560 };
/** How strong the costume is drawn, from left to right. */
const STRENGTHS = [1, 0.5, 0.2];
/** The victory's frames: how many, and one picture every how many. */
const FRAMES = 72,
  EVERY = 3;

for (const id of COSTUMED)
  for (const [name, floor] of Object.entries(FLOORS))
    test(`fade ${id} ${name}`, async ({ browser, page }) => {
      await ask(page, "pick", await cropsOf(browser, "pick"));
      await page.setViewportSize({ width: 800, height: 460 });
      await page.route("**/faded-figures", (r) =>
        r.fulfill({
          contentType: "text/html",
          body: '<body style="margin:0"></body>',
        }),
      );
      await page.goto("/faded-figures");
      await showAskedCast(page);
      await page.evaluate(
        async ({ id, skin, floor, strengths }) => {
          // Shows what the page was asked for.
          await import("/redesign.ts" as string);
          const { fadedFigures } = await import("/faded-figures.ts" as string);
          const stage = await fadedFigures(
            strengths.map((_, i) => ({ id, skin, x: 200 + i * 200, y: 260 })),
            { floor },
          );
          stage.pixels(strengths);
        },
        {
          id,
          skin: { skin: costumeOf(id), stage: 3 },
          floor,
          strengths: STRENGTHS,
        },
      );
      await page.screenshot({ path: join(OUT, `fade-${id}-${name}.png`) });
    });

for (const id of COSTUMED)
  test(`victory ${id}`, async ({ browser }) => {
    await withFight(
      browser,
      {
        mode: "duel",
        court: "lantern-yard",
        cast: [id, "voltkit"],
        skins: { name: COLLECTION, ids: [costumeOf(id)] },
        standing: { x: 700, y: 640 },
      },
      "polished",
      async (page) => {
        const step = await onFixedClock(page);
        // The round's banner stands right over the winner.
        await page.addStyleTag({
          content:
            "body * { visibility: hidden !important } " +
            "body canvas { visibility: visible !important }",
        });
        await page.evaluate(() => (window as any).__win());
        for (let f = 0; f < FRAMES; f++) {
          await step();
          if (f % EVERY === 0)
            await page.screenshot({
              path: join(
                OUT,
                `victory-${id}-${String(f).padStart(2, "0")}.png`,
              ),
            });
        }
      },
      {
        crops: await cropsOf(browser, "pick"),
        prepare: async (page) => {
          await ask(page, "pick");
          await page.clock.install();
        },
      },
    );
  });
