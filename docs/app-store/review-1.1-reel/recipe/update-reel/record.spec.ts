/**
 * Films the version 1.1 Reel's shots (README.md here) in the real client,
 * frame by frame, each filling the 9:16 frame, to OUT/raw/<shot>.mp4, and
 * writes the round each was (OUT/rounds/<shot>.json) for the game's sound.
 *
 *   PW_CHROMIUM=<chrome> npx playwright test \
 *     --config scripts/instagram/update-reel/playwright.config.ts record.spec.ts
 *
 * ONLY=gift,globe picks shots.
 */
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { film } from "../../app-store/preview/film";
import { openShot } from "./open-shot";
import { FPS, OUT, PAGE, PART, SHOTS } from "./plan";
import { framesOf } from "./timing";

/** A court without hazards. */
const QUIET = "classic";
/**
 * The round as the sound render hears it: without the court's hazards,
 * which would sound from outside the picture.
 */
const heard = (snap: any) => ({
  ...snap,
  arena: QUIET,
  events: snap.events.filter((e: any) => e.kind !== "hazard"),
});

const only = process.env.ONLY?.split(",");

for (const shot of SHOTS.filter((s) => !only || only.includes(s.shot)))
  test(shot.shot, async ({ browser }) => {
    test.setTimeout(1_800_000);
    const { page, tick } = await openShot(browser, shot, PAGE);
    try {
      const snaps: unknown[] = [];
      await film(
        page,
        `${OUT}/raw/${shot.shot}.mp4`,
        framesOf(shot.shot),
        async (p, f) => {
          await tick(p, f);
          snaps.push(heard(await p.evaluate(() => (window as any).__snap)));
        },
        undefined,
        PART,
      );
      mkdirSync(`${OUT}/rounds`, { recursive: true });
      writeFileSync(
        `${OUT}/rounds/${shot.shot}.json`,
        JSON.stringify({ tick: FPS, snaps }),
      );
    } finally {
      await page.context().close();
    }
  });
