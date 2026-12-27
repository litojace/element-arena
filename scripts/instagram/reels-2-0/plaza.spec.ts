/**
 * Films the 2.0 Reel's shots of the Plaza (plaza-scenes.ts) upright, frame by
 * frame, to OUT/raw/<scene>.mp4 (README.md here).
 *
 *   SCENES=plaza-pads npx playwright test \
 *     --config scripts/instagram/reels-2-0/playwright.config.ts plaza.spec.ts --trace off
 *
 * A shot of the pitch or of somebody fishing leaves what the game would sound
 * in OUT/told/ (plaza-heard.ts).
 *
 * STILLS=<n> writes every n-th frame to OUT/stills/<scene>/ instead.
 */
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { film, step } from "../../app-store/preview/film";
import { FPS, OUT, PART } from "./plan";
import { checkTheCard, heardFishing } from "./plaza-angler";
import { ballNow, ballWithThePeople } from "./plaza-ball";
import { director } from "./plaza-direct";
import { toldOf } from "./plaza-heard";
import {
  everybodyReady,
  gather,
  openThePlaza,
  stopTheClock,
} from "./plaza-page";
import { PLAZA_SCENES } from "./plaza-scenes";

const stills = Number(process.env.STILLS) || 0;

for (const name of process.env.SCENES?.split(",") ?? Object.keys(PLAZA_SCENES))
  test(name, async ({ browser }) => {
    test.setTimeout(3_600_000);
    const scene = PLAZA_SCENES[name];
    const { page, context } = await openThePlaza(browser, scene);
    try {
      await gather(page, scene);
      await everybodyReady(page, scene);
      await stopTheClock(page, scene);
      await ballWithThePeople(page);
      const { frame } = director(scene);
      const live = (f: number) => frame(page, f / FPS, 1 / FPS);
      for (let f = -Math.round(scene.warm * FPS); f < 0; f++) {
        await live(f);
        await step(page);
      }
      const opens = await page.evaluate(() => Date.now());
      const folder = `${OUT}/stills/${name}`;
      if (stills) mkdirSync(folder, { recursive: true });
      const seen: Parameters<typeof toldOf>[0] = [];
      const frames = await film(
        page,
        stills ? null : `${OUT}/raw/${name}.mp4`,
        Math.round(scene.seconds * FPS),
        async (_, f) => {
          const over = await live(f);
          if (scene.ball) seen.push({ ball: await ballNow(page), over });
        },
        async (_, f) => {
          if (stills && f % stills === 0)
            await page.screenshot({
              path: `${folder}/${String(f).padStart(4, "0")}.png`,
              clip: PART,
              animations: "allow",
            });
        },
        PART,
      );
      if (scene.angler) await checkTheCard(page, name);
      const told = scene.angler
        ? await heardFishing(page, opens)
        : toldOf(seen);
      if (told.length) {
        mkdirSync(`${OUT}/told`, { recursive: true });
        writeFileSync(`${OUT}/told/${name}.json`, JSON.stringify(told));
      }
      console.log(`${name}: ${frames} frames`);
    } finally {
      await context.close();
    }
  });
