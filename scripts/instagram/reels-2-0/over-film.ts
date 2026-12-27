/**
 * Words and cards laid over the first seconds of a film, frame by frame
 * (opening.ts, deal.ts): the page shows the film in its `#shot`, `each` puts
 * the rest where it is at that moment, and the film goes on from the frame
 * after. STILLS=0,42 writes only those frames.
 */
import { chromium, type Page } from "@playwright/test";
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { Clip } from "../../app-store/preview/film";
import { run, showChecked } from "../reel-page";
import { FPS, OUT, REEL } from "./plan";

/** Eased in and out, 0 to 1. */
export const ease = (k: number) => {
  const c = Math.min(1, Math.max(0, k));
  return c < 0.5 ? 4 * c ** 3 : 1 - (-2 * c + 2) ** 3 / 2;
};

export async function overFilm(o: {
  /** OUT/raw/<film>.mp4, from this frame, or its first. */
  film: string;
  from?: number;
  /** What it writes: OUT/raw/<name>.mp4. */
  name: string;
  html: string;
  frames: number;
  each: (page: Page, t: number) => Promise<void>;
}) {
  const shots = `${OUT}/over/${o.name}`;
  rmSync(shots, { recursive: true, force: true });
  mkdirSync(shots, { recursive: true });
  // prettier-ignore
  run("ffmpeg", ["-v", "error", "-y", "-i", `${OUT}/raw/${o.film}.mp4`, "-vf", `trim=start_frame=${o.from ?? 0},setpts=PTS-STARTPTS`, "-frames:v", String(o.frames), "-q:v", "2", `${shots}/%03d.jpg`]);
  const files = readdirSync(shots).sort();
  if (files.length < o.frames)
    throw new Error(`${o.name}: ${o.film} has only ${files.length} frames`);
  const browser = await chromium.launch(
    process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
  );
  const stills = process.env.STILLS?.split(",").map(Number);
  try {
    const page = await browser.newPage({ viewport: REEL });
    mkdirSync(`${OUT}/words`, { recursive: true });
    await showChecked(page, `${OUT}/words/${o.name}.html`, o.html);
    const clip = stills ? null : new Clip(`${OUT}/raw/${o.name}.mp4`);
    for (let f = 0; f < o.frames; f++) {
      if (stills && !stills.includes(f)) continue;
      const shot = readFileSync(`${shots}/${files[f]}`).toString("base64");
      await page.evaluate(async (shot) => {
        const img = document.getElementById("shot") as HTMLImageElement;
        img.src = `data:image/jpeg;base64,${shot}`;
        await img.decode();
      }, shot);
      await o.each(page, f / FPS);
      const png = await page.screenshot();
      if (stills) writeFileSync(`${OUT}/raw/${o.name}-${f}.png`, png);
      else await clip!.add(png);
    }
    await clip?.close();
  } finally {
    await browser.close();
  }
}
