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
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "@playwright/test";
import { openHub } from "../../../tests/visual/helpers";
import {
  REPLAY_HEROES,
  replayPage,
  settleFight,
  startFight,
  type ReplayedFight,
} from "../../../tests/visual/replayed-fight";
import { saveTextures } from "./save-textures";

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
  await saveTextures(page, COURT, OUT, LEVEL, { whole: !!BOSS });
  await page.context().close();
});
