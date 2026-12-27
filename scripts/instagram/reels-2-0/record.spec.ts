/**
 * Films the 2.0 Reels' fights (scenes.ts) upright, frame by frame, from the
 * snapshots cast.ts dumped, to OUT/raw/<scene>.mp4 (README.md here).
 *
 *   SCENES=roster-last npx playwright test \
 *     --config scripts/instagram/reels-2-0/playwright.config.ts record.spec.ts --trace off
 *
 * STILLS=<n> writes every n-th frame to OUT/stills/<scene>/ instead, and
 * draws nothing else: a quick look.
 */
import { test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import type { Spot } from "../../app-store/preview/battle-sim";
import { cameraView, showSteered } from "../../app-store/preview/battles";
import { film, step } from "../../app-store/preview/film";
import { openFight, showBossBar } from "../launch-reel/open-fight";
import { BOSS_BAR, barShown } from "./boss-bar";
import { track } from "./camera";
import { FPS, OUT, PAGE, PART } from "./plan";
import { LOADS, dealAgain, stopClockAfter } from "./repeatable";
import type { Scene } from "./scene";
import { SCENES } from "./scenes";
import {
  filmFrames,
  gameFrame,
  getsReady,
  isSlow,
  slowStep,
} from "./slow-motion";

const stills = Number(process.env.STILLS) || 0;
/** The scene's camera (camera.ts), counted from the game's own zoom. */
async function cameraFor(page: Page, scene: Scene, where: Spot[][]) {
  const own = (await cameraView(page)).height / scene.camera.widest;
  return track(scene, where).map((s) => ({ ...s, z: s.z * own }));
}

for (const name of process.env.SCENES?.split(",") ?? Object.keys(SCENES))
  test(name, async ({ browser }) => {
    test.setTimeout(3_600_000);
    const scene = SCENES[name];
    const { page, context, where } = await openFight(browser, name, {
      page: PAGE,
      seen: PART.width,
      out: OUT,
      bare: true,
      // A stranger sees who is winning.
      numbers: {
        quiet: scene.quiet,
        aside: scene.aside ?? (scene.round ? {} : undefined),
      },
      plates: scene.plates,
      bossBar: scene.bossBar === undefined ? undefined : BOSS_BAR,
      // They would lie on the Reel's own words.
      ultNames: false,
    });
    try {
      // The clock stops before the warm-up, so every snapshot arrives 1/FPS
      // apart (scripts/app-store/preview/record.spec.ts).
      await stopClockAfter(page, LOADS);
      await dealAgain(page, scene.seed ?? 1);
      const camera = await cameraFor(page, scene, where);
      const show = async (f: number) => {
        // In slow motion the game's frame is shown once, and stays.
        if (!isSlow(scene, f) || gameFrame(scene, f) > gameFrame(scene, f - 1))
          await showSteered(
            page,
            scene.warm + gameFrame(scene, f),
            camera[scene.warm + f],
          );
        if (scene.bossBar !== undefined)
          await showBossBar(
            page,
            barShown(scene.bossBar, f / FPS, scene.bossBarUntil),
          );
      };
      for (let f = -scene.warm; f < 0; f++) {
        await show(f);
        await step(page);
      }
      // The art finishes loading in real time; the game's time stands still.
      await page.waitForTimeout(1500);
      const folder = `${OUT}/stills/${name}`;
      if (stills) mkdirSync(folder, { recursive: true });
      const frames = await film(
        page,
        stills ? null : `${OUT}/raw/${name}.mp4`,
        filmFrames(scene),
        (_, f) => show(f),
        async (_, f) => {
          if (stills && f % stills === 0)
            await page.screenshot({
              path: `${folder}/${String(f).padStart(4, "0")}.png`,
              clip: PART,
              animations: "allow",
            });
        },
        PART,
        async (_, f) => {
          if (isSlow(scene, f))
            return slowStep(page, scene.slow!, camera[scene.warm + f]);
          if (isSlow(scene, f + 1)) await getsReady(page);
          await step(page);
        },
      );
      console.log(`${name}: ${frames} frames`);
    } finally {
      await context.close();
    }
  });
