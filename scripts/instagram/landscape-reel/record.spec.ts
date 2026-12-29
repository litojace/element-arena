/**
 * Films a take's match (dump.ts) in the real client, frame by frame, 4:3 at
 * 1440 x 1080, to OUT/raw/<take>.mp4 (README.md here).
 *
 *   TAKE=<take> npx playwright test \
 *     --config scripts/instagram/landscape-reel/playwright.config.ts record.spec.ts --trace off
 *
 * PART=<k>/<n> films one of n parts (each plays up to its start first), to
 * film several at once. STILLS=<n> writes every n-th frame as a picture.
 */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { cameraView, showSteered } from "../../app-store/preview/battles";
import { film, step } from "../../app-store/preview/film";
import { openFight } from "../launch-reel/open-fight";
import { LOADS, dealAgain, stopClockAfter } from "../reels-2-0/repeatable";
import { WARM_UP } from "../reels-2-0/scene";
import { WIDEST, track } from "./camera";
import { OUT, PAGE } from "./plan";
import { TAKES } from "./takes";

const take = process.env.TAKE ?? "";
const [part, parts] = (process.env.PART ?? "1/1").split("/").map(Number);
const stills = Number(process.env.STILLS) || 0;

test(`film ${take} ${part}/${parts}`, async ({ browser }) => {
  test.setTimeout(3_600_000);
  const { page, context, where } = await openFight(browser, take, {
    page: PAGE,
    seen: PAGE.width,
    sharp: true,
    out: OUT,
  });
  try {
    await stopClockAfter(page, LOADS);
    await dealAgain(page, 1);
    const own = (await cameraView(page)).height / WIDEST;
    const camera = track(where, TAKES[take].opensOn).map((s) => ({
      ...s,
      z: s.z * own,
    }));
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
    const folder = `${OUT}/stills/${take}`;
    if (stills) mkdirSync(folder, { recursive: true });
    const file = `${OUT}/raw/${take}${parts > 1 ? `-${part}` : ""}.mp4`;
    await film(
      page,
      stills ? null : file,
      to - from,
      (_, f) => show(from + f),
      async (_, f) => {
        if (stills && (from + f) % stills === 0)
          await page.screenshot({
            path: `${folder}/${String(from + f).padStart(4, "0")}.png`,
            animations: "allow",
          });
      },
    );
  } finally {
    await context.close();
  }
});
