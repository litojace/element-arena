/** The skins side by side on a pale court and a dark one, facing the player,
 * to the left and away; and what a frame costs with six of them fighting. */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "@playwright/test";
import { withFight } from "../../champion-redesign/court/arena-page";
import type { Fight } from "../../champion-redesign/court/fights";
import { frameCost } from "../../champion-redesign/court/frame-cost";
import { championOf } from "../looks";
import { ask, cropsOf, STAGE, VERSIONS, WORN } from "./versions";

const OUT = resolve(process.env.OUT ?? "costumes-2-0");
mkdirSync(OUT, { recursive: true });
const FPS = 30;
/** Each view's picture, well inside its second (VIEWS, arena-page.ts). */
const SHOTS = { front: 24, side: 54, back: 84 };
/** The player's own fighter keeps its aim; the others turn, to the right of it. */
const STANDING = [WORN.skins[0]!, ...WORN.skins];
const wearing = (skins: readonly string[]) => ({
  cast: skins.map(championOf),
  skins: { name: WORN.name, ids: [...skins], stage: STAGE },
});

/** What a player can set: how much is drawn, and how much moves. */
const SETTINGS = {
  high: { graphics: "high", still: false },
  medium: { graphics: "medium", still: false },
  low: { graphics: "low", still: false },
  "reduced-motion": { graphics: "high", still: true },
} as const;

for (const court of ["frostbite-lake", "lantern-yard"])
  for (const version of VERSIONS)
    for (const [setting, { graphics, still }] of Object.entries(SETTINGS))
      test(`court ${court} ${version} ${setting}`, async ({ browser }) => {
        await withFight(
          browser,
          {
            mode: "ffa",
            court,
            ...wearing(STANDING),
            standing: { x: 700, y: 640 },
          },
          "polished",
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
            for (let f = 1; f <= SHOTS.back; f++) {
              await step();
              for (const [view, at] of Object.entries(SHOTS))
                if (at === f)
                  await page.screenshot({
                    path: join(
                      OUT,
                      `${court}-${version}-${setting}-${view}.png`,
                    ),
                  });
            }
          },
          {
            graphics,
            crops: await cropsOf(browser, version),
            prepare: async (page) => {
              await ask(page, version);
              if (still) await page.emulateMedia({ reducedMotion: "reduce" });
              await page.clock.install();
            },
          },
        );
      });

test("cost", async ({ browser }) => {
  // GRAPHICS=low|medium: another level than High.
  const graphics = (process.env.GRAPHICS ?? "high") as
    "high" | "medium" | "low";
  // Six fighters, whatever the group's size.
  const six = [0, 1, 2, 3, 4, 5].map((i) => WORN.skins[i % WORN.skins.length]!),
    rows: object[] = [];
  const crops = Object.fromEntries(
    await Promise.all(
      VERSIONS.map(async (v) => [v, await cropsOf(browser, v)] as const),
    ),
  );
  for (let round = 0; round < (Number(process.env.ROUNDS) || 3); round++)
    // Each goes first in turn: a machine that warms up favors none.
    for (const version of VERSIONS.map(
      (_, i) => VERSIONS[(i + round) % VERSIONS.length]!,
    ))
      await withFight(
        browser,
        { mode: "ffa", court: "lantern-yard", ...wearing(six) },
        "polished",
        async (page) => {
          rows.push({ graphics, version, round, ...(await frameCost(page)) });
          console.log(JSON.stringify(rows.at(-1)));
          writeFileSync(join(OUT, "cost.json"), JSON.stringify(rows, null, 2));
        },
        {
          graphics,
          crops: crops[version],
          prepare: (page) => ask(page, version),
        },
      );
});
