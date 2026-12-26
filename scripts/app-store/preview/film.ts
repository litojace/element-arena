/**
 * Frame-by-frame filming for the App Store app previews (README.md here):
 * the page runs on Playwright's clock, every frame steps it by 1/30 s (the
 * game's loop, the arena's tick and the page's CSS animations alike), and
 * each frame's screenshot is piped to ffmpeg. The clip is smooth however
 * slowly this machine draws (as scripts/ult-video and scripts/pvp-video).
 */
import type { Page } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

export const FPS = 30;
const FFMPEG = process.env.FFMPEG ?? "ffmpeg";

/**
 * Stops the page's clock at its current time; from here time moves only
 * through `step`. Call after the scene is staged and its art is loaded.
 */
export async function freezeClock(page: Page) {
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
  await page.evaluate(() => {
    // The page's CSS animations follow the stepped clock too.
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

/** Frames stepped so far, by page (frameMs). */
const stepped = new WeakMap<Page, number>();

/**
 * The milliseconds of frame `n` (from 1): whole milliseconds that add up
 * exactly to n/FPS seconds (33, 33, 34 at 30 fps). Playwright's clock
 * moves in whole milliseconds and rounds 1000/30 up to 34, so the page's
 * clock ran 2% fast against the 30-a-second snapshots it was fed: the
 * client's interpolation kept running into the newest snapshot and
 * snapping back, and the fighters juddered (owner, 18 Dec).
 */
export function frameMs(n: number) {
  return Math.round((n * 1000) / FPS) - Math.round(((n - 1) * 1000) / FPS);
}

/** One frame of time: the clock and the CSS animations, by frameMs. */
export async function step(page: Page) {
  const n = (stepped.get(page) ?? 0) + 1;
  stepped.set(page, n);
  const ms = frameMs(n);
  await page.clock.runFor(ms);
  await page.evaluate((ms) => (window as any).__stepAnimations?.(ms), ms);
}

/** A clip being written: frames in, a near-lossless H.264 master out. */
export class Clip {
  private ff: ChildProcess;
  private done: Promise<void>;
  frames = 0;
  constructor(readonly path: string) {
    mkdirSync(dirname(path), { recursive: true });
    this.ff = spawn(
      FFMPEG,
      [
        "-y",
        "-loglevel",
        "error",
        "-f",
        "image2pipe",
        "-framerate",
        String(FPS),
        "-c:v",
        "png",
        "-i",
        "-",
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "10",
        "-pix_fmt",
        "yuv444p",
        path,
      ],
      { stdio: ["pipe", "inherit", "inherit"] },
    );
    this.done = new Promise((resolve, reject) =>
      this.ff.on("close", (code) =>
        code === 0
          ? resolve()
          : reject(new Error(`ffmpeg failed (${code}) writing ${path}`)),
      ),
    );
  }
  async add(png: Buffer) {
    this.frames++;
    if (!this.ff.stdin!.write(png))
      await new Promise((r) => this.ff.stdin!.once("drain", r));
  }
  async close() {
    this.ff.stdin!.end();
    await this.done;
  }
}

/**
 * Films `frames` frames: before each, `beforeFrame(page, f)` (an arena
 * tick, a tap), then a 1/FPS step, `afterFrame` (a measurement) and a
 * screenshot.
 */
export async function film(
  page: Page,
  path: string | null,
  frames: number,
  beforeFrame: (page: Page, f: number) => Promise<void>,
  afterFrame?: (page: Page, f: number) => Promise<void>,
  /** The part of the page filmed, in CSS px (default: all of it). */
  part?: { x: number; y: number; width: number; height: number },
) {
  // No path: the frames are stepped and measured (afterFrame), not filmed.
  const clip = path ? new Clip(path) : null;
  for (let f = 0; f < frames; f++) {
    await beforeFrame(page, f);
    await step(page);
    await afterFrame?.(page, f);
    if (clip)
      await clip.add(
        (await page.screenshot({ animations: "allow", clip: part })) as Buffer,
      );
  }
  await clip?.close();
  return frames;
}
