/**
 * The game's own premiere filmed from the game on a stepped clock (as
 * scripts/comic-clip does), with its sounds: OUT=<folder>, SIZE=852x393,
 * LANGS=en,vi; STRIP=1 for a frame every 0.5 s and no clip; CALM=1 with
 * Reduce motion, LOW=1 on Low graphics.
 */
import { expect, test, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openLobby, skipTour } from "../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";
import { runIn } from "./on-page";

const run = (page: Page, name: string, ...args: unknown[]) =>
  runIn(page, "real-premiere.ts", name, ...args);

const OUT = process.env.OUT!;
const [WIDTH, HEIGHT] = (process.env.SIZE ?? "852x393").split("x").map(Number);
const STRIP = !!process.env.STRIP;
const CALM = !!process.env.CALM;
const SCALE = Number(process.env.SCALE ?? 2);
const FPS = 30;
const SECONDS = 12.5;

async function step(page: Page, frame: number) {
  const at = (f: number) => Math.round((f * 1000) / FPS);
  const ms = at(frame + 1) - at(frame);
  await page.clock.runFor(ms);
  await run(page, "stepAnimations", ms);
}

for (const lang of (process.env.LANGS ?? "en").split(","))
  test(`premiere ${lang}`, async ({ browser }) => {
    const phone = WIDTH < 1300;
    const context = await browser.newContext({
      viewport: { width: WIDTH, height: HEIGHT },
      isMobile: phone,
      hasTouch: phone,
      deviceScaleFactor: SCALE,
      reducedMotion: CALM ? "reduce" : "no-preference",
    });
    const page = await context.newPage();
    page.on("pageerror", (e) => console.log(e.message));
    page.on("console", (m) => m.type() === "error" && console.log(m.text()));
    await skipTour(page);
    await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
    if (process.env.LOW)
      await page.addInitScript(() =>
        localStorage.setItem("ea-graphics", "low"),
      );
    await page.clock.install();
    await openLobby(page);
    if (WIDTH === 852) await setInsets(page, ISLAND);
    await page.evaluate(() => document.fonts.ready);
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
    await run(page, "premiere");
    await expect
      .poll(
        async () => {
          await page.clock.runFor(33);
          return page.locator(".story-comic .sp-skip").count();
        },
        { timeout: 60_000, intervals: [20] },
      )
      .toBe(1);
    const from = await page.evaluate(() => performance.now());
    const frames = mkdtempSync(join(tmpdir(), "premiere-"));
    mkdirSync(OUT, { recursive: true });
    const name = `${OUT}/premiere-${lang}-${WIDTH}x${HEIGHT}${CALM ? "-calm" : ""}${process.env.LOW ? "-low" : ""}`;
    for (let frame = 0; frame < SECONDS * FPS; frame++) {
      await run(page, "stepAnimations", 0);
      if (!STRIP || frame % (FPS / 2) === 0)
        await page.screenshot({
          path: STRIP
            ? `${name}-${String(frame / FPS).padStart(4, "0")}.png`
            : join(frames, `${String(frame).padStart(4, "0")}.jpg`),
          ...(STRIP ? {} : { type: "jpeg" as const, quality: 93 }),
          animations: "allow",
        });
      await step(page, frame);
    }
    if (STRIP) return;
    const sound = (await run(page, "soundtrack", from)) as any;
    const raw = join(frames, "sound.pcm");
    writeFileSync(raw, Buffer.from(sound.pcm, "base64"));
    writeFileSync(`${name}-sounds.json`, JSON.stringify(sound.heard, null, 1));
    // prettier-ignore
    execFileSync("ffmpeg", ["-y", "-loglevel", "error",
      "-framerate", String(FPS), "-i", join(frames, "%04d.jpg"),
      "-f", "s16le", "-ar", String(sound.rate), "-ac", "1", "-i", raw,
      "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20",
      "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2",
      "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", `${name}.mp4`]);
  });
