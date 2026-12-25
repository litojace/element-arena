/**
 * Films the 2.0 Reels' fights (scenes.ts) upright, frame by frame, from the
 * snapshots cast.ts dumped, to OUT/raw/<scene>.mp4 (README.md here).
 *
 *   SCENES=roster-duel npx playwright test \
 *     --config scripts/instagram/reels-2-0/playwright.config.ts record.spec.ts --trace off
 *
 * STILLS=<n> writes every n-th frame to OUT/stills/<scene>/ instead, and
 * draws nothing else: a quick look.
 */
import { test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import type { Spot } from "../../app-store/preview/battle-sim";
import { cameraView, showSteered } from "../../app-store/preview/battles";
import { direct } from "../../app-store/preview/director";
import { film, freezeClock, step } from "../../app-store/preview/film";
import { openFight } from "../launch-reel/open-fight";
import { FPS, OUT, PAGE, PART } from "./plan";
import { SCENES, type Scene } from "./scenes";

const stills = Number(process.env.STILLS) || 0;
/** Room round the fighters in an upright picture, in world units. */
const ROOM = { side: 70, top: 230, bottom: 150 };

/** The director's camera, framed for the upright picture. */
async function cameraFor(page: Page, scene: Scene, where: Spot[][]) {
  const { closest, widest } = scene.camera;
  const track = direct(where, {
    view: { width: (widest * PART.width) / PART.height, height: widest },
    maxZoom: widest / closest,
    wholeParty: true,
    margin: ROOM,
  });
  // The director zooms from the widest view; the game's camera from its own.
  const own = (await cameraView(page)).height / widest;
  return track.map((s) => ({ ...s, z: s.z * own }));
}

for (const name of process.env.SCENES?.split(",") ?? Object.keys(SCENES))
  test(name, async ({ browser }) => {
    test.setTimeout(3_600_000);
    const scene = SCENES[name];
    const { page, context, where } = await openFight(browser, name, {
      page: PAGE,
      seen: PART.width,
      out: OUT,
      words: false,
      ultNames: scene.ultNames,
    });
    try {
      // The clock stops before the warm-up, so every snapshot arrives 1/FPS
      // apart (scripts/app-store/preview/record.spec.ts).
      await freezeClock(page);
      const track = await cameraFor(page, scene, where);
      const show = (f: number) =>
        showSteered(page, scene.warm + f, track[scene.warm + f]);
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
        Math.round(scene.seconds * FPS),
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
      );
      console.log(`${name}: ${frames} frames`);
    } finally {
      await context.close();
    }
  });
