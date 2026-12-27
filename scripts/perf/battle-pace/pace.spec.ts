/**
 * What a frame of the same fight costs to draw, stepped on a stopped clock:
 * draws, triangles, filled area by layer, a painted frame's time and our own
 * step's.
 */
import { test } from "@playwright/test";
import { writeFileSync } from "node:fs";
import {
  frameCost,
  framePicture,
  watchFrameCost,
} from "../../../tests/visual/frame-cost";
import { openHub, skipTour } from "../../../tests/visual/helpers";
import {
  replayPage,
  settleFight,
  startFight,
  stepFight,
  stepSlowly,
} from "../../../tests/visual/replayed-fight";
import {
  EVERY,
  FIGHT,
  PLAY_SECONDS,
  REPS,
  SHOT,
  TICKS_A_FRAME,
  record,
} from "./settings";

test("pace", async ({ browser }) => {
  const page = await replayPage(browser, FIGHT.level, { perf: true });
  await page.clock.install();
  await skipTour(page);
  await openHub(page);
  await startFight(page, FIGHT);
  await settleFight(page);
  await watchFrameCost(page);
  await page.evaluate(() => {
    const w = window as any,
      loop = w.__battle.loop,
      step = loop.callback;
    w.__steps = [];
    loop.callback = (time: number, delta: number) => {
      const from = w.__now();
      step(time, delta);
      w.__steps.push(w.__now() - from);
    };
  });
  const rows: object[] = [],
    frames = (PLAY_SECONDS * 60) / EVERY;
  for (let i = 0; i < frames; i++) {
    await page.evaluate(() => ((window as any).__steps.length = 0));
    if (TICKS_A_FRAME) await stepSlowly(page, EVERY / 2, TICKS_A_FRAME);
    else await stepFight(page, EVERY / 2);
    const steps = await page.evaluate(() => [...(window as any).__steps]);
    rows.push({ ...(await frameCost(page, REPS)), steps });
    if (SHOT && i === Math.floor(frames / 2))
      writeFileSync(SHOT, await framePicture(page));
  }
  const after = await page.evaluate(() => {
    const w = window as any;
    /** What the textures hold, in MB (four bytes a pixel). */
    let count = 0,
      pixels = 0;
    for (const t of Object.values(w.__battle.textures.list) as any[])
      for (const s of t.source)
        if (s.glTexture) {
          count++;
          pixels += s.width * s.height;
        }
    return { fought: w.__fought, textures: [count, (pixels * 4) / 2 ** 20] };
  });
  record({ slow: TICKS_A_FRAME, rows, ...after });
});
