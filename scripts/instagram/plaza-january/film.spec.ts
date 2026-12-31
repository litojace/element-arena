/**
 * Films a Reel's scene frame by frame to OUT/<scene>/film.mp4.
 *
 *   SCENES=lights npx playwright test \
 *     --config scripts/instagram/plaza-january/playwright.config.ts film --trace off
 *
 * STILLS=<n> writes every n-th frame to OUT/<scene>/stills/ instead; FROM and
 * TO (seconds) film only that part of it.
 */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { film, step } from "../../app-store/preview/film";
import { direct } from "./director";
import { SCENES } from "./scenes";
import { openScene } from "./stage";
import { FPS, OUT, PART } from "./view";

const stills = Number(process.env.STILLS) || 0;

for (const name of process.env.SCENES?.split(",") ?? Object.keys(SCENES))
  test(name, async ({ browser }) => {
    const scene = SCENES[name];
    const from = Number(process.env.FROM ?? 0),
      to = Number(process.env.TO ?? scene.seconds);
    const { page, context } = await openScene(browser, scene);
    try {
      const first = Math.round(from * FPS);
      for (let f = -Math.round(scene.warm * FPS); f < first; f++) {
        await direct(page, scene, f / FPS);
        await step(page);
      }
      const folder = `${OUT}/${name}/stills`;
      if (stills) mkdirSync(folder, { recursive: true });
      const frames = await film(
        page,
        stills ? null : `${OUT}/${name}/film.mp4`,
        Math.round(to * FPS) - first,
        (page, f) => direct(page, scene, (first + f) / FPS),
        async (page, f) => {
          if (stills && f % stills === 0)
            await page.screenshot({
              path: `${folder}/${String(first + f).padStart(4, "0")}.png`,
              clip: PART,
              animations: "allow",
            });
        },
        PART,
      );
      console.log(`${name}: ${frames} frames`);
    } finally {
      await context.close();
    }
  });
