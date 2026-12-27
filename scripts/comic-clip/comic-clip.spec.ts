/**
 * A story comic filmed from the game, read by its own Auto from its first
 * panel to its last, for a chapter's review (docs/story-comics.md, "Look
 * at it"): a clip with its sounds, or a strip of frames to check one by
 * one.
 *
 *   COMICS=ch1.planA OUT=/tmp/clips npx playwright test \
 *     --config scripts/comic-clip/playwright.config.ts --trace off
 *
 * Options: LANGS=en,vi (default en); SIZE=844x390; STRIP=1 for frames
 * 0.2 s apart on sheets instead of a clip (STRIP=0.1 for closer ones),
 * each frame cut to the comic's page; REPLY=2 picks the second answer to
 * each question, whose own page the first never shows; FFMPEG=<path>;
 * BEFORE=<module.ts> BEFORE_WITH=<file.json> runs the module's `before(id,
 * json)` in the page first, for a trial that films the comic timed or cut
 * another way (scripts/story-voices).
 *
 * Time is stepped, never real: the page runs on Playwright's clock and its
 * CSS animations are moved with it, 1/30 s a frame, so a slow machine films
 * exactly what a phone at 30 fps shows. The sounds are those the comic
 * asked for, at their moments, through the game's effects bus rendered
 * offline (page-side.ts). A comic's song isn't in the clip.
 */
import { expect, test, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { openLobby, skipTour } from "../../tests/visual/helpers";

const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const PAGE_SIDE = `/@fs${ROOT}/scripts/comic-clip/page-side.ts`;
const COMICS = (process.env.COMICS ?? "").split(",").filter(Boolean);
const LANGS = (process.env.LANGS ?? "en").split(",");
const [WIDTH, HEIGHT] = (process.env.SIZE ?? "844x390").split("x").map(Number);
/** Seconds between a strip's frames, or 0 for a clip. */
const STRIP =
  Number(process.env.STRIP ?? 0) === 1 ? 0.2 : Number(process.env.STRIP ?? 0);
const OUT = resolve(process.env.OUT ?? "comic-clips");
const FFMPEG = process.env.FFMPEG ?? "ffmpeg";
const FPS = 30;
const STEP = 1000 / FPS;
/** Which answer it picks, from 1. */
const REPLY = Number(process.env.REPLY ?? 1);
/** What a trial does to the comic before it opens, and what it is told. */
const BEFORE = process.env.BEFORE && resolve(process.env.BEFORE);
const BEFORE_WITH =
  process.env.BEFORE_WITH &&
  JSON.parse(readFileSync(process.env.BEFORE_WITH, "utf8"));
/** A comic longer than this is stuck. */
const MOST_FRAMES = 180 * FPS;
/** How long a page that asks waits, its replies up, before one is
 *  picked: a reader reads its last bubble first. */
const REPLY_AFTER = 2 * FPS;
/** Frames across a strip's sheet, and down it. */
const SHEET = { across: 5, down: 6 };

const call = (page: Page, name: string, arg: unknown) =>
  page.evaluate(
    async ({ from, name, arg }) =>
      (await import(/* @vite-ignore */ from))[name](arg),
    { from: PAGE_SIDE, name, arg },
  );

const ffmpeg = (...args: string[]) =>
  execFileSync(FFMPEG, ["-y", "-loglevel", "error", ...args]);

/**
 * Step the page past frame `frame`. Playwright's clock takes whole
 * milliseconds and rounds up, so each step is a whole number that keeps to
 * the frames' own times: 33.3 ms at every step ran the sound 2% slow.
 */
async function step(page: Page, frame: number) {
  const ms = Math.round((frame + 1) * STEP) - Math.round(frame * STEP);
  await page.clock.runFor(ms);
  await call(page, "stepAnimations", ms);
}

/** Which page is on, and how much of each of its lines shows, 0 to 1. */
const wordsShown = (page: Page) =>
  page.evaluate(() => {
    const on = document.querySelector<HTMLElement>(".sc-page.is-current");
    const words = on?.querySelectorAll<HTMLElement>(".sc-bubble, .sc-caption");
    return {
      page: on?.dataset.page,
      shown: [...(words ?? [])].map((w) => +getComputedStyle(w).opacity),
    };
  });

/** The comic open at its first frame, on the stepped clock. */
async function openStepped(page: Page, id: string) {
  await call(page, "openFilmed", id);
  const comic = page.locator(".story-comic");
  await expect
    .poll(
      async () => {
        await page.clock.runFor(STEP);
        return comic.count();
      },
      { timeout: 60_000, intervals: [20] },
    )
    .toBe(1);
  await page.locator(".sc-auto").evaluate((b: HTMLElement) => b.click());
}

function encodeClip(
  frames: string,
  file: string,
  sound: { rate: number; pcm: string },
) {
  const raw = join(frames, "sound.pcm");
  writeFileSync(raw, Buffer.from(sound.pcm, "base64"));
  ffmpeg(
    ...["-framerate", String(FPS), "-i", join(frames, "%04d.jpg")],
    ...["-f", "s16le", "-ar", String(sound.rate), "-ac", "1", "-i", raw],
    ...["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20"],
    ...["-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2"],
    ...["-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", file],
  );
}

const encodeStrip = (frames: string, file: string) =>
  ffmpeg(
    ...["-framerate", "1", "-i", join(frames, "%04d.jpg")],
    "-vf",
    `scale=560:-2:flags=lanczos,tile=${SHEET.across}x${SHEET.down}:padding=6:color=magenta`,
    ...["-q:v", "3", file],
  );

for (const id of COMICS)
  for (const lang of LANGS)
    test(`${id} in ${lang}`, async ({ browser }) => {
      const phone = WIDTH < 1000;
      const context = await browser.newContext({
        viewport: { width: WIDTH, height: HEIGHT },
        isMobile: phone,
        hasTouch: phone,
        deviceScaleFactor: STRIP ? 1 : 2,
      });
      const page = await context.newPage();
      page.on("pageerror", (e) => console.log(`[${id}] ${e.message}`));
      await skipTour(page);
      await page.addInitScript(
        (l) => localStorage.setItem("ea-locale", l),
        lang,
      );
      await page.clock.install();
      await openLobby(page);
      await page.evaluate(() => document.fonts.ready);
      await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
      const told =
        BEFORE &&
        (await page.evaluate(
          async ({ from, id, told }) =>
            (await import(/* @vite-ignore */ from)).before(id, told),
          { from: `/@fs${BEFORE}`, id, told: BEFORE_WITH },
        ));
      await openStepped(page, id);

      const from = await page.evaluate(() => performance.now());
      const frames = mkdtempSync(join(tmpdir(), "comic-clip-"));
      const every = STRIP ? Math.round(STRIP * FPS) : 1;
      const box = STRIP
        ? await page.locator(".sc-pages").boundingBox()
        : undefined;
      const words: Awaited<ReturnType<typeof wordsShown>>[] = [];
      let shots = 0;
      let asked = 0;
      let frame = 0;
      for (; frame < MOST_FRAMES; frame++) {
        await call(page, "stepAnimations", 0);
        words.push(await wordsShown(page));
        if (frame % every === 0)
          await page.screenshot({
            path: join(frames, `${String(shots++).padStart(4, "0")}.jpg`),
            type: "jpeg",
            quality: 92,
            animations: "allow",
            clip: box ?? undefined,
          });
        await step(page, frame);
        // Closing, it fades to what is under it: not part of the comic.
        if (!(await page.locator(".story-comic:not(.is-closing)").count()))
          break;
        const reply = page.locator(".sc-replies:not([hidden]) .sc-reply");
        if (
          (await reply.count()) &&
          // Hidden till the page's last bubble is up (story.css, sc-reply).
          (await reply.first().isVisible()) &&
          ++asked % REPLY_AFTER === 0
        )
          await reply.nth(REPLY - 1).evaluate((b: HTMLElement) => b.click());
      }
      expect(frame, `${id} never ended`).toBeLessThan(MOST_FRAMES);
      const lasted = (await page.evaluate(() => performance.now())) - from;
      expect(
        Math.abs(lasted - (frame + 1) * STEP),
        `${id}: its sound and picture drift apart (ms)`,
      ).toBeLessThan(2 * STEP);

      mkdirSync(OUT, { recursive: true });
      const name = join(
        OUT,
        `${id}-${lang}-${WIDTH}x${HEIGHT}${REPLY > 1 ? `-reply${REPLY}` : ""}`,
      );
      if (STRIP) encodeStrip(frames, `${name}-strip-%02d.jpg`);
      else {
        const sound = await call(page, "soundtrack", from);
        encodeClip(frames, `${name}.mp4`, sound);
        // What plays when, to check against the frames.
        writeFileSync(`${name}-sounds.json`, JSON.stringify(sound.heard));
        // Which words show in each frame, to time a voice by.
        writeFileSync(
          `${name}-words.json`,
          JSON.stringify({ fps: FPS, told, words }),
        );
      }
      console.log(`${name}: ${(frame / FPS).toFixed(1)} s, ${shots} frames`);
      await context.close();
    });
