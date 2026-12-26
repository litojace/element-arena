/**
 * What the Reels drawn in Chromium share (ipad-reel.ts, launch-reel/): the
 * box words must stay in, a page opened with its fonts and checked before
 * it is ever saved, and a finished file's probe.
 */
import type { Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { assertNoFontFallback } from "../../tests/visual/font-fallback";
import { outsideKeep, type Box } from "../tiktok/safe-zone";

/**
 * Where words may go (docs/instagram.md): inside the grid's 3:4 (y 240 to
 * 1680), clear of the Reel's buttons (the right 140 px, the bottom ~320 px)
 * and, since the cover is also the story, of the story's bars (the top
 * 260 px, the bottom 330 px).
 */
export const KEEP = { left: 60, top: 270, right: 940, bottom: 1590 };

async function keptBoxes(p: Page) {
  return p.$$eval("[data-keep]", (els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return {
        what: (el as HTMLElement).dataset.keep!,
        box: { x: r.x, y: r.y, width: r.width, height: r.height } as Box,
      };
    }),
  );
}

/** Opens `html` (saved as `file`), then stops if a kept box leaves `keep`
 * or a letter falls back to another font. */
export async function showChecked(
  p: Page,
  file: string,
  html: string,
  keep = KEEP,
) {
  const name = path.basename(file, ".html");
  writeFileSync(file, html);
  await p.goto("file://" + path.resolve(file), { waitUntil: "load" });
  await p.evaluate(() =>
    Promise.all([
      document.fonts.load("400 96px Anton", "A"),
      document.fonts.load("800 30px Archivo", "A"),
      document.fonts.load("800 30px Barlow", "A"),
    ]).then(() => document.fonts.ready.then(() => undefined)),
  );
  const past = outsideKeep(name, await keptBoxes(p), keep);
  if (past.length) throw new Error(past.join("\n"));
  await assertNoFontFallback(p, name);
}

/** Runs a tool; its output. */
export const run = (cmd: string, args: string[]) =>
  execFileSync(cmd, args, { stdio: ["ignore", "pipe", "inherit"] }).toString();

/** A video file's streams and length. */
export function probe(file: string) {
  const out = JSON.parse(
    run("ffprobe", [
      "-v",
      "error",
      "-show_entries",
      "stream=codec_type,codec_name,profile,pix_fmt,width,height,r_frame_rate,sample_rate,channels:format=duration",
      "-of",
      "json",
      file,
    ]),
  );
  return out as {
    streams: Record<string, string | number>[];
    format: { duration: string };
  };
}
