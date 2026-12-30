/**
 * A comic panel as the game shows it, with today's backdrop and with new
 * pictures in its place. The game's own files stay as they are: the page is
 * handed the pictures of PAINTED instead, name for name.
 *
 *   OUT=/tmp/look npx playwright test \
 *     --config scripts/comic-blender/look/playwright.config.ts --trace off
 *
 * Options: PAINTED=<folder> (default scripts/comic-blender/painted);
 * MOMENTS=ch1.planA:3.4,ch1.opening:2 (a comic and the seconds into it);
 * SIZES=844x390,667x375; WHICH=new leaves today's out; FILM=6.5 also films
 * that many seconds of the first moment's comic from its start; FFMPEG=<path>.
 */
import { test, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import {
  call,
  FPS,
  openAsAPhone,
  openStepped,
  step,
} from "../../comic-clip/stepped";

const OUT = resolve(process.env.OUT ?? "test-results/comic-blender-look");
const PAINTED = resolve(process.env.PAINTED ?? "scripts/comic-blender/painted");
const FILM = Number(process.env.FILM ?? 0);
const FFMPEG = process.env.FFMPEG ?? "ffmpeg";
const MOMENTS = (process.env.MOMENTS ?? "ch1.planA:3.4").split(",").map((m) => {
  const [comic, seconds] = m.split(":");
  return { comic, seconds: Number(seconds) };
});
const SIZES = (process.env.SIZES ?? "844x390,667x375").split(",").map((s) => {
  const [width, height] = s.split("x").map(Number);
  return { width, height };
});

const WHICH = (["today", "new"] as const).filter((which) =>
  (process.env.WHICH ?? "today,new").split(",").includes(which),
);

/** Hands the page every picture PAINTED has under a name the game asks for. */
async function dressAnew(page: Page) {
  await page.route(/\/scenery\/painted\/[\w-]+\.webp/, (route) => {
    const name = /painted\/([\w-]+\.webp)/.exec(route.request().url())![1];
    const file = join(PAINTED, name);
    // (Vite also asks for each picture as a module that holds its address.)
    return route.request().resourceType() === "image" && existsSync(file)
      ? route.fulfill({ path: file, contentType: "image/webp" })
      : route.continue();
  });
}

/** Where the story waits for the player's reply, the first one is given. */
const reply = (page: Page) =>
  page.evaluate(() => {
    const replies = [...document.querySelectorAll<HTMLElement>(".sc-reply")];
    const shown = replies.filter((b) => b.offsetParent !== null);
    if (shown.length && !shown.some((b) => b.dataset.picked)) {
      shown[0].dataset.picked = "yes";
      shown[0].click();
    }
  });

for (const { width, height } of SIZES)
  for (const which of WHICH)
    for (const [i, { comic, seconds }] of MOMENTS.entries())
      test(`${comic} at ${seconds} s, ${which}, ${width}x${height}`, async ({
        browser,
      }) => {
        const { context, page } = await openAsAPhone(browser, {
          size: { width, height },
          lang: "en",
          scale: 2,
        });
        if (which === "new") await dressAnew(page);
        await openStepped(page, comic);
        mkdirSync(OUT, { recursive: true });
        const name = `${comic}-${seconds}s-${width}x${height}-${which}`;
        const film = FILM > 0 && i === 0;
        const frames = film ? mkdtempSync(join(tmpdir(), "comic-panel-")) : "";
        const at = Math.round(seconds * FPS);
        const last = film ? Math.max(at, Math.round(FILM * FPS)) : at;
        for (let frame = 0; frame <= last; frame++) {
          await call(page, "stepAnimations", 0);
          if (film)
            await page.screenshot({
              path: join(frames, `${String(frame).padStart(4, "0")}.jpg`),
              type: "jpeg",
              quality: 92,
              animations: "allow",
            });
          if (frame === at)
            await page.screenshot({
              path: join(OUT, `${name}.png`),
              animations: "allow",
            });
          await step(page, frame);
          await reply(page);
        }
        if (film)
          execFileSync(FFMPEG, [
            ...["-y", "-loglevel", "error", "-framerate", String(FPS)],
            ...["-i", join(frames, "%04d.jpg"), "-c:v", "libx264"],
            ...["-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart"],
            join(OUT, `${name}.mp4`),
          ]);
        await context.close();
      });
