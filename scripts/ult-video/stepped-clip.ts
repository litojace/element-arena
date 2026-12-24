/**
 * Filming the game one stepped frame at a time (README.md): the page runs on
 * Playwright's clock, which moves only between captures, so a clip shows the
 * game as a phone would whatever this machine's speed.
 */
import type { Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const FFMPEG = process.env.FFMPEG ?? "ffmpeg";

/** From here time moves only in steps, the page's CSS animations with it. */
export async function holdClock(page: Page) {
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
  await page.evaluate(() => {
    const w = window as any;
    w.__animClock = 0;
    w.__animStart = new WeakMap();
    w.__stepAnimations = (ms: number) => {
      w.__animClock += ms;
      for (const a of document.getAnimations()) {
        if (!w.__animStart.has(a)) {
          w.__animStart.set(
            a,
            w.__animClock - ms - (Number(a.currentTime) || 0),
          );
          a.pause();
        }
        a.currentTime = w.__animClock - w.__animStart.get(a);
      }
    };
  });
}

/** One frame: the arena's tick (window.__tick), the game, the page's CSS. */
export async function stepFrame(page: Page, fps: number) {
  await page.evaluate(() => (window as any).__tick());
  await page.clock.runFor(1000 / fps);
  await page.evaluate((ms) => (window as any).__stepAnimations(ms), 1000 / fps);
}

export async function captureFrame(page: Page, dir: string, frame: number) {
  writeFileSync(
    join(dir, `${String(frame).padStart(4, "0")}.png`),
    await page.screenshot({ animations: "allow" }),
  );
}

/** Join a folder's captured frames into an H.264 MP4, which any phone plays. */
export function joinFrames(dir: string, clip: string, fps: number) {
  execFileSync(FFMPEG, [
    ...["-y", "-loglevel", "error", "-framerate", String(fps)],
    ...["-i", join(dir, "%04d.png")],
    ...["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18"],
    ...["-movflags", "+faststart", clip],
  ]);
}
