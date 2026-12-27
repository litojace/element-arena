/**
 * Films the 2.0 Reel's shots of the Plaza (plaza-scenes.ts) upright, frame by
 * frame, to OUT/raw/<scene>.mp4 (README.md here).
 *
 *   SCENES=plaza-pads npx playwright test \
 *     --config scripts/instagram/reels-2-0/playwright.config.ts plaza.spec.ts --trace off
 *
 * STILLS=<n> writes every n-th frame to OUT/stills/<scene>/ instead.
 */
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { film, step } from "../../app-store/preview/film";
import { PITCH_BOTS } from "../../../packages/shared/src/plaza-cast";
import { FPS, OUT, PART } from "./plan";
import { director } from "./plaza-direct";
import {
  everybodyReady,
  gather,
  openThePlaza,
  stopTheClock,
  layTheBall,
  layTheMatch,
  ringTheTeams,
  keepThemNow,
  keepWhatIsHeard,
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
      await everybodyReady(page, [
        ...scene.people.map((p) => p.character),
        ...(scene.match ? PITCH_BOTS.map((b) => b.character) : []),
      ]);
      await stopTheClock(page, scene);
      await layTheBall(page, scene);
      await keepWhatIsHeard(page);
      if (scene.teamRings) await ringTheTeams(page);
      if (scene.pitch || scene.now) await keepThemNow(page, scene.people);
      const { frame } = director(scene);
      const live = async (f: number) => {
        if (scene.dog)
          await page.evaluate(
            ([x, y]) => (window as any).__plaza.sendPet(x, y, x, y),
            scene.dog,
          );
        await page.evaluate((t) => ((window as any).__filmT = t), f / FPS);
        return frame(page, f / FPS, 1 / FPS);
      };
      const hold = async (f: number) => {
        if (scene.match) {
          if (f < 0) await layTheMatch(page, scene.match);
          if (f === 0) await told(true);
          return;
        }
        const till = scene.heldTill ?? -3;
        if (f === till) await told(true);
        if (!scene.ball || f > till) return;
        const { waits } = scene;
        if (waits && f < till)
          await layTheBall(page, { ...scene, ball: waits, roll: [0, 0] }, true);
        else await layTheBall(page, scene);
      };
      const told = (on: boolean) =>
        page.evaluate((on) => ((window as any).__quiet = !on), on);
      await told(false);
      for (let f = -Math.round(scene.warm * FPS); f < 0; f++) {
        // An Orb Ball take is held as it is laid until 0.1 s before the
        // film, so the picture has settled on it: the page glides the ball
        // and the bots to where they are told to be.
        await hold(f);
        await live(f);
        await step(page);
      }
      const folder = `${OUT}/stills/${name}`;
      if (stills) mkdirSync(folder, { recursive: true });
      const frames = await film(
        page,
        stills ? null : `${OUT}/raw/${name}.mp4`,
        Math.round(scene.seconds * FPS),
        async (_, f) => {
          await hold(f);
          await live(f);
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
      console.log(`${name}: ${frames} frames`);
      // What the game would have played, for orb-sound (pitch-offline.ts).
      const calls = await page.evaluate(() => (window as any).__told ?? []);
      if (calls.length) {
        mkdirSync(`${OUT}/sound`, { recursive: true });
        writeFileSync(`${OUT}/sound/${name}-told.json`, JSON.stringify(calls));
        console.log(`${name}: ${calls.length} sound calls kept`);
      }
    } finally {
      await context.close();
    }
  });
