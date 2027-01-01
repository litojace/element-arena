/**
 * A film of the real game whose time moves only in frame steps, as in
 * scripts/ult-video: it shows what a phone at FPS frames a second would,
 * whatever this machine's speed. Install the page's clock before the game
 * opens (`page.clock.install()`) and pause it before the first `step`.
 */
import type { Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";

export const FPS = 30;

/** When a frame is (ms): whole, as the page's clock counts, so the film never
 * drifts from what was heard. */
const frameAt = (frame: number) => Math.round((frame * 1000) / FPS);

/** The page's clock on by one frame. */
export const step = (page: Page, frame: number) =>
  page.clock.runFor(frameAt(frame + 1) - frameAt(frame));

/** Keeps the page as it stands, as the film's `frame` in `dir`. */
export async function shoot(page: Page, dir: string, frame: number) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    `${dir}/${String(frame).padStart(4, "0")}.jpg`,
    await page.screenshot({ animations: "allow", type: "jpeg", quality: 88 }),
  );
}

/** The frames kept in `dir`, as the film `to`. */
export const film = (dir: string, to: string) =>
  execFileSync("ffmpeg", [
    ...["-y", "-loglevel", "error", "-framerate", String(FPS)],
    ...["-i", `${dir}/%04d.jpg`, "-c:v", "libx264", "-crf", "20"],
    ...["-pix_fmt", "yuv420p", to],
  ]);
