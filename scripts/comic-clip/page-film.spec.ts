/**
 * One page of a story comic filmed from the game: turned to at once, then
 * played for so many seconds on the stepped clock. For a page somebody works
 * on, where filming the whole comic (comic-clip.spec.ts) takes minutes.
 *
 *   PAGE=ch2.wreck/the-wave SECONDS=5.5 OUT=<folder> NAME=after npx playwright \
 *     test page-film.spec --config scripts/comic-clip/playwright.config.ts --trace off
 *
 * Options: SIZE=852x393; LANGS=en (the first is filmed); SCALE=2;
 * MOTION=reduced; LOW=1 for Low graphics; STILLS=3.1,3.4 also keeps those
 * seconds as PNGs; CLIP=0 takes the stills alone; SOUND=0 leaves it silent;
 * REPLY=<id> answers a page on the way that asks (else its first answer);
 * FFMPEG=<path>.
 */
import { expect, test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { DOUBLE_TAP_MS } from "../../apps/client/src/story/press-guard";
import {
  call,
  FPS,
  openAsAPhone,
  openStepped,
  pressAuto,
  step,
} from "./stepped";

const [COMIC, PAGE] = (process.env.PAGE ?? "").split("/");
const [WIDTH, HEIGHT] = (process.env.SIZE ?? "852x393").split("x").map(Number);
const SECONDS = Number(process.env.SECONDS ?? 5);
const LANG = (process.env.LANGS ?? "en").split(",")[0];
const OUT = resolve(process.env.OUT ?? "page-film");
const NAME = process.env.NAME ?? PAGE;
const FFMPEG = process.env.FFMPEG ?? "ffmpeg";
const STILLS = (process.env.STILLS ?? "")
  .split(",")
  .filter(Boolean)
  .map(Number);
const REPLY = process.env.REPLY;
const CLIP = process.env.CLIP !== "0";

/**
 * Turns pages until `PAGE` is the one on show. Where a page waits for an
 * answer, it gives `REPLY`, else the first one.
 */
async function turnTo(page: import("@playwright/test").Page) {
  const comic = page.locator(".story-comic");
  for (let turns = 0; turns < 40; turns++) {
    if ((await comic.getAttribute("data-page")) === PAGE) return;
    await comic.evaluate((layer, reply) => {
      const replies = [
        ...layer.querySelectorAll<HTMLButtonElement>('[data-comic="reply"]'),
      ];
      const press =
        replies.find((b) => b.dataset.reply === reply) ??
        replies[0] ??
        layer.querySelector<HTMLButtonElement>('[data-comic="next"]');
      press?.click();
    }, REPLY);
    // (Sooner, the next press would count as the same one.)
    await page.clock.runFor(DOUBLE_TAP_MS);
  }
  throw new Error(`page-film: ${COMIC} never came to the page "${PAGE}"`);
}

test(`${COMIC}/${PAGE}`, async ({ browser }) => {
  const { context, page } = await openAsAPhone(browser, {
    size: { width: WIDTH, height: HEIGHT },
    lang: LANG,
    scale: Number(process.env.SCALE ?? 2),
    reduced: process.env.MOTION === "reduced",
  });
  page.on("pageerror", (e) => console.log(`[${COMIC}] ${e.message}`));
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  if (process.env.LOW)
    await page.evaluate(() => localStorage.setItem("ea-graphics", "low"));
  await openStepped(page, COMIC);
  await pressAuto(page); // off: it stays on the page it is turned to.
  await expect
    .poll(
      async () => {
        await page.clock.runFor(50);
        return page.locator(".story-comic").getAttribute("data-whole");
      },
      { timeout: 60_000, intervals: [10] },
    )
    .not.toBeNull();
  await turnTo(page);

  mkdirSync(OUT, { recursive: true });
  const from = await page.evaluate(() => performance.now());
  const frames = mkdtempSync(join(tmpdir(), "page-film-"));
  const at = new Map(STILLS.map((s) => [Math.round(s * FPS), s]));
  const last = CLIP ? Math.round(SECONDS * FPS) : Math.max(0, ...at.keys());
  for (let frame = 0; frame <= last; frame++) {
    await call(page, "stepAnimations", 0);
    if (CLIP)
      await page.screenshot({
        path: join(frames, `${String(frame).padStart(4, "0")}.jpg`),
        type: "jpeg",
        quality: 93,
        animations: "allow",
      });
    const still = at.get(frame);
    if (still !== undefined)
      await page.screenshot({
        path: join(OUT, `${NAME}-${still}s.png`),
        animations: "allow",
      });
    await step(page, frame);
  }
  // (A page whose cast didn't paint has its words and nobody: never a film of
  // that by mistake.)
  expect(errors, `${COMIC}/${PAGE}: the page's own errors`).toEqual([]);
  if (CLIP) {
    const sound =
      process.env.SOUND === "0"
        ? undefined
        : await call(page, "soundtrack", from);
    const raw = join(frames, "sound.pcm");
    if (sound) writeFileSync(raw, Buffer.from(sound.pcm, "base64"));
    execFileSync(FFMPEG, [
      ...["-y", "-loglevel", "error", "-framerate", String(FPS)],
      ...["-i", join(frames, "%04d.jpg")],
      ...(sound
        ? ["-f", "s16le", "-ar", String(sound.rate), "-ac", "1", "-i", raw]
        : []),
      ...["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18"],
      ...["-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2"],
      ...(sound ? ["-c:a", "aac", "-b:a", "160k"] : []),
      ...["-movflags", "+faststart", join(OUT, `${NAME}.mp4`)],
    ]);
  }
  await context.close();
});
