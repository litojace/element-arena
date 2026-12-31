/**
 * Films a Reel's round (dump.ts) in the real client, frame by frame, 1080 x
 * 1920, to OUT/raw/<reel>.mp4, one frame a tick from the take's first
 * (README.md here).
 *
 *   REEL=<reel> npx playwright test \
 *     --config scripts/instagram/moment-reels/playwright.config.ts record.spec.ts --trace off
 *
 * STILLS=150,320 writes only those ticks, as pictures, to OUT/stills/.
 * PART=<k>/<n> films one of n parts (each plays up to its start first).
 */
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { showSteered } from "../../app-store/preview/battles";
import { film, step } from "../../app-store/preview/film";
import { openFight } from "../launch-reel/open-fight";
import { LOADS, dealAgain, stopClockAfter } from "../reels-2-0/repeatable";
import { filmed, leaning, underEndCard } from "./camera";
import { playedRuns, shownFrames } from "./edit-list";
import { punched } from "./punch";
import { filmPatches } from "./film-patches";
import { FPS, OPENS_ON, OUT, WARM_UP } from "./plan";
import { reelOf } from "./reels";
import { ownWidth, turnUpright } from "./upright";

const name = process.env.REEL ?? "";
const [part, parts] = (process.env.PART ?? "1/1").split("/").map(Number);
const stills = (process.env.STILLS || undefined)?.split(",").map(Number);

test(`film ${name} ${part}/${parts}`, async ({ browser }) => {
  test.setTimeout(3_600_000);
  const reel = reelOf(name);
  const { from: first } = reel.take;
  const { page, context, where } = await openFight(browser, name, {
    page: OPENS_ON,
    seen: OPENS_ON.width,
    // The whole page is the picture, and 1.2 keeps names inside the page.
    patches: filmPatches(reel),
    out: OUT,
  });
  try {
    await turnUpright(page);
    await stopClockAfter(page, LOADS);
    await dealAgain(page, 1);
    const whole = await ownWidth(page);
    console.log(`${name}: the game's own view is ${whole} units wide`);
    const fight = filmed(
      where,
      WARM_UP,
      playedRuns(reel.edit).map(([a, b]) => [a - first, b - first]),
      reel.camera,
      whole,
    );
    const card = shownFrames(reel.edit)[Math.round(reel.endCard * FPS)].tick;
    const at = (tick: number) => WARM_UP + tick - first;
    const steady = (reel.leans ?? []).reduce(
      (shots, lean) =>
        leaning(
          shots,
          { ...lean, from: at(lean.from), to: at(lean.to) },
          whole,
        ),
      underEndCard(fight, at(card), whole),
    );
    const camera = punched(steady, where, (reel.punches ?? []).map(at));
    const frames = where.length - WARM_UP;
    const [from, to] = [part - 1, part].map((k) =>
      Math.round((k * frames) / parts),
    );
    const show = (f: number) =>
      showSteered(page, WARM_UP + f, camera[WARM_UP + f]);
    for (let f = -WARM_UP; f < from; f++) {
      await show(f);
      await step(page);
      // The art finishes loading in real time; the game's time stands still.
      if (f === -1) await page.waitForTimeout(1500);
    }
    for (const folder of ["raw", "stills"])
      mkdirSync(`${OUT}/${folder}`, { recursive: true });
    // Where the overlays find the court in the picture (overlay.ts).
    if (part === 1)
      writeFileSync(
        `${OUT}/raw/${name}-camera.json`,
        JSON.stringify({ whole, shots: camera.slice(WARM_UP) }),
      );
    const last = stills ? Math.max(...stills) - first + 1 : to;
    await film(
      page,
      stills ? null : `${OUT}/raw/${name}${parts > 1 ? `-${part}` : ""}.mp4`,
      last - from,
      (_, f) => show(from + f),
      async (_, f) => {
        if (stills?.includes(first + from + f))
          await page.screenshot({
            path: `${OUT}/stills/${name}-${String(first + from + f).padStart(4, "0")}.png`,
            animations: "allow",
          });
      },
    );
  } finally {
    await context.close();
  }
});
