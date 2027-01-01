/**
 * What a court's own textures hold in a real fight, as the game made them:
 * each one's picture and size, for the contrast numbers (contrast.py) and
 * the picture memory of two builds side by side.
 *
 *   COURT=sandstorm-canyon LEVEL=high OUT=<folder> \
 *     npx playwright test --config scripts/court-blender/look/playwright.config.ts textures
 *
 * BOSS=grumblecrag weighs that boss's raid in place of a duel: every texture
 * the fight holds by its size, and the floor's picture besides.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "@playwright/test";
import { openHub } from "../../../tests/visual/helpers";
import {
  REPLAY_HEROES,
  replayPage,
  settleFight,
  startFight,
  type ReplayedFight,
} from "../../../tests/visual/replayed-fight";

const BOSS = process.env.BOSS,
  COURT = BOSS ?? process.env.COURT ?? "sandstorm-canyon",
  OUT = resolve(process.env.OUT ?? "court-look"),
  LEVEL = (process.env.LEVEL ?? "high") as ReplayedFight["level"];

test(`${COURT}'s textures, ${LEVEL}`, async ({ browser }) => {
  mkdirSync(OUT, { recursive: true });
  const page = await replayPage(browser, LEVEL);
  await page.clock.install();
  await openHub(page);
  await startFight(page, {
    ...(BOSS
      ? { mode: "raid", boss: BOSS, heroes: REPLAY_HEROES.duel }
      : { mode: "duel", court: COURT, heroes: REPLAY_HEROES.duel }),
    level: LEVEL,
    still: true,
  } as ReplayedFight);
  await settleFight(page);
  const made = await page.evaluate(
    ({ court, whole }) => {
      const { textures } = (window as any).__battle.scene.getScene("arena");
      return (textures.getTextureKeys() as string[])
        .filter((key) => whole || key.includes(court))
        .map((key) => {
          const from = textures.get(key).getSourceImage() as HTMLCanvasElement;
          if (whole && !key.startsWith("arena-floor"))
            return { key, width: from.width, height: from.height };
          const canvas = document.createElement("canvas");
          canvas.width = from.width;
          canvas.height = from.height;
          canvas.getContext("2d")!.drawImage(from, 0, 0);
          const png = canvas.toDataURL("image/png").split(",")[1];
          return { key, width: from.width, height: from.height, png };
        });
    },
    { court: COURT, whole: !!BOSS },
  );
  if (made.length === 0) throw new Error(`${COURT}: no texture of its own`);
  const sizes = made.map(({ key, width, height, png }) => {
    if (png)
      writeFileSync(
        join(OUT, `${key}-${LEVEL}.png`),
        Buffer.from(png, "base64"),
      );
    return { key, width, height, mb: (width * height * 4) / 2 ** 20 };
  });
  writeFileSync(
    join(OUT, `textures-${LEVEL}.json`),
    JSON.stringify(sizes, null, 2),
  );
  const total = sizes.reduce((sum, { mb }) => sum + mb, 0);
  for (const { key, width, height, mb } of sizes)
    console.log(`${key}  ${width}x${height}  ${mb.toFixed(1)} MB`);
  console.log(`${COURT} ${LEVEL}: ${total.toFixed(1)} MB of textures`);
  await page.context().close();
});
