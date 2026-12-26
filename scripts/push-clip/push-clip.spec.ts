/**
 * Films other fighters being pushed, and writes down where each frame draws
 * them (README.md beside this file). The game's server runs in the page on
 * Playwright's clock, so every run of a scene is the same fight.
 */
import { test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { SCENES } from "./scenes";
import { openStage, play } from "./stage";

const OUT = resolve(process.env.OUT ?? "push-clip");
const NAME = process.env.NAME ?? "push";
const FPS = Number(process.env.FPS) || 60;
const LATENCY = Number(process.env.LATENCY ?? 40);
const JITTER = Number(process.env.JITTER ?? 0);
const GRAPHICS = process.env.GRAPHICS ?? "high";
const CALM = !!process.env.CALM;
const FILM = process.env.FILM !== "0";
const names = process.env.SCENES?.split(",") ?? Object.keys(SCENES);

for (const name of names)
  test(name, async ({ browser }) => {
    test.setTimeout(900_000);
    const scene = SCENES[name];
    if (!scene) throw new Error(`push-clip: no scene called "${name}"`);
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: FILM ? 2 : 1,
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
    await page.addInitScript(
      ([graphics, calm]) => {
        localStorage.setItem("ea-graphics", graphics as string);
        if (calm) document.documentElement.dataset.motion = "reduced";
      },
      [GRAPHICS, CALM] as const,
    );
    if (CALM) await page.emulateMedia({ reducedMotion: "reduce" });
    await page.clock.install();
    await openStage(page, scene, { latency: LATENCY, jitter: JITTER });

    const frames = join(OUT, `${NAME}-${name}-frames`);
    rmSync(frames, { recursive: true, force: true });
    mkdirSync(frames, { recursive: true });
    const drawn = await play(page, scene, FPS, (frame) =>
      FILM
        ? page.screenshot({
            path: join(frames, `${String(frame).padStart(4, "0")}.jpg`),
            animations: "allow",
            type: "jpeg",
            quality: 95,
          })
        : Promise.resolve(),
    );
    writeFileSync(
      join(OUT, `${NAME}-${name}.json`),
      JSON.stringify({ name, FPS, LATENCY, JITTER, GRAPHICS, CALM, drawn }),
    );
    if (FILM)
      execFileSync(process.env.FFMPEG ?? "ffmpeg", [
        ..."-y -loglevel error -framerate".split(" "),
        String(FPS),
        "-i",
        join(frames, "%04d.jpg"),
        ..."-c:v libx264 -pix_fmt yuv420p -crf 18 -movflags +faststart".split(
          " ",
        ),
        join(OUT, `${NAME}-${name}.mp4`),
      ]);
    if (!process.env.SHOTS) rmSync(frames, { recursive: true, force: true });
    await context.close();
  });
