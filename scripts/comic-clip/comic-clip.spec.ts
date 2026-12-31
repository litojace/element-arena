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
 * each frame cut to the comic's page; YOU=<champion> for who the player is
 * (somebody the panels don't already show); REPLY=2 picks the second answer
 * to each question (the last one, where it has fewer), whose own page the
 * first never shows; MOTION=reduced films it as Reduce motion shows it;
 * FFMPEG=<path>.
 *
 * Time is stepped, never real: the page runs on Playwright's clock and its
 * CSS animations are moved with it, 1/30 s a frame, so a slow machine films
 * exactly what a phone at 30 fps shows. The sounds are those the comic
 * asked for, at their moments, through the game's effects bus rendered
 * offline (page-side.ts). LINGER=quiet:4,bottle:5 stays that many seconds
 * longer on those pages (by id), so their place is heard on its own. SOUND=1
 * films nothing: it puts the comic's sound as it is now under the clip
 * already in OUT, in half the time. LOG=1 also writes <clip>.json: when each
 * panel opened and each sound played, s (scripts/story-audio/).
 */
import { expect, test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  call,
  FPS,
  openAsAPhone,
  openStepped,
  pressAuto,
  step,
  STEP,
} from "./stepped";

const COMICS = (process.env.COMICS ?? "").split(",").filter(Boolean);
const LANGS = (process.env.LANGS ?? "en").split(",");
const [WIDTH, HEIGHT] = (process.env.SIZE ?? "844x390").split("x").map(Number);
/** Seconds between a strip's frames, or 0 for a clip. */
const STRIP =
  Number(process.env.STRIP ?? 0) === 1 ? 0.2 : Number(process.env.STRIP ?? 0);
/** Who the player is; the harness's own if none is named. */
const YOU = process.env.YOU;
const OUT = resolve(process.env.OUT ?? "comic-clips");
const FFMPEG = process.env.FFMPEG ?? "ffmpeg";
/** Settings → Reduce motion, on. */
const REDUCED = process.env.MOTION === "reduced";
/** Which answer it picks, from 1. */
const REPLY = Number(process.env.REPLY ?? 1);
/** A comic longer than this is stuck. */
const MOST_FRAMES = 180 * FPS;
/** How long a page that asks waits, its replies up, before one is
 *  picked: a reader reads its last bubble first. */
const REPLY_AFTER = 2 * FPS;
/** Pages it stays longer on, and how many frames. */
const LINGER = new Map(
  (process.env.LINGER ?? "")
    .split(",")
    .filter(Boolean)
    .map((entry) => {
      const [page, seconds] = entry.split(":");
      if (!(Number(seconds) > 0))
        throw new Error(`LINGER: "${entry}" is not <page id>:<seconds>`);
      return [page, Math.round(Number(seconds) * FPS)] as const;
    }),
);
/** Only the sound, put under the clip already in OUT. */
const SOUND = !!process.env.SOUND;
/** Write down when each panel opened and each sound played. */
const LOG = !!process.env.LOG;
/** Where the game keeps its songs. */
const MUSIC = fileURLToPath(
  new URL("../../apps/client/src/music", import.meta.url),
);
/** Frames across a strip's sheet, and down it. */
const SHEET = { across: 5, down: 6 };

const ffmpeg = (...args: string[]) =>
  execFileSync(FFMPEG, ["-y", "-loglevel", "error", ...args]);

interface Sound {
  rate: number;
  channels: number;
  pcm: string;
}
/** ffmpeg's arguments to read a soundtrack, kept in `folder`. */
function readsSound(folder: string, { rate, channels, pcm }: Sound) {
  const raw = join(folder, "sound.pcm");
  writeFileSync(raw, Buffer.from(pcm, "base64"));
  const how = ["-f", "s16le", "-ar", String(rate), "-ac", String(channels)];
  return [...how, "-i", raw];
}
const AAC = ["-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart"];

const encodeClip = (frames: string, file: string, sound: Sound) =>
  ffmpeg(
    ...["-framerate", String(FPS), "-i", join(frames, "%04d.jpg")],
    ...readsSound(frames, sound),
    ...["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20"],
    ...["-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2"],
    ...[...AAC, file],
  );

/** The clip already filmed, with this sound under it. */
function replaceSound(folder: string, file: string, sound: Sound) {
  const out = join(folder, "clip.mp4");
  ffmpeg(
    ...["-i", file, ...readsSound(folder, sound)],
    ...["-map", "0:v", "-map", "1:a", "-c:v", "copy", ...AAC, out],
  );
  copyFileSync(out, file);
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
      const { context, page } = await openAsAPhone(browser, {
        size: { width: WIDTH, height: HEIGHT },
        lang,
        scale: STRIP ? 1 : 2,
        reduced: REDUCED,
      });
      page.on("pageerror", (e) => console.log(`[${id}] ${e.message}`));
      // The real music, not the harness's silence (song-stand-in.ts).
      await page.route("**/music/tune-*.m4a", (route) =>
        route.fulfill({
          path: join(MUSIC, basename(new URL(route.request().url()).pathname)),
          contentType: "audio/mp4",
        }),
      );
      await openStepped(page, id, YOU);

      const from = await page.evaluate(() => performance.now());
      const frames = mkdtempSync(join(tmpdir(), "comic-clip-"));
      const every = STRIP ? Math.round(STRIP * FPS) : 1;
      const box = STRIP
        ? await page.locator(".sc-pages").boundingBox()
        : undefined;
      let shots = 0;
      let asked = 0;
      const opened: { at: number; page: string; panel: number }[] = [];
      const lingering = new Map(LINGER);
      let resumeAt = -1;
      let frame = 0;
      for (; frame < MOST_FRAMES; frame++) {
        await call(page, "stepAnimations", 0);
        if (LOG) {
          const { page: id = "", shown = "1" } = await page
            .locator(".story-comic")
            .evaluate((node: HTMLElement) => ({ ...node.dataset }));
          const last = opened.at(-1);
          if (last?.page !== id || last.panel !== Number(shown) - 1)
            opened.push({ at: frame / FPS, page: id, panel: +shown - 1 });
        }
        if (!SOUND && frame % every === 0)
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
        if (frame === resumeAt) await pressAuto(page);
        const pageId = lingering.size
          ? await page.locator(".story-comic").getAttribute("data-page")
          : null;
        const linger = pageId && lingering.get(pageId);
        if (pageId && linger) {
          lingering.delete(pageId);
          await pressAuto(page);
          resumeAt = frame + linger;
        }
        const reply = page.locator(".sc-replies:not([hidden]) .sc-reply");
        const replies = await reply.count();
        if (
          replies &&
          // Hidden till the page's last bubble is up (story.css, sc-reply).
          (await reply.first().isVisible()) &&
          ++asked % REPLY_AFTER === 0
        )
          // Where a page has fewer answers than that, its last.
          await reply
            .nth(Math.min(REPLY, replies) - 1)
            .evaluate((b: HTMLElement) => b.click());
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
        `${id}-${lang}-${WIDTH}x${HEIGHT}${REPLY > 1 ? `-reply${REPLY}` : ""}${REDUCED ? "-reduced" : ""}`,
      );
      if (STRIP) encodeStrip(frames, `${name}-strip-%02d.jpg`);
      else {
        const sound = await call(page, "soundtrack", from);
        if (SOUND) replaceSound(frames, `${name}.mp4`, sound);
        else encodeClip(frames, `${name}.mp4`, sound);
        if (LOG)
          writeFileSync(
            `${name}.json`,
            JSON.stringify({
              seconds: frame / FPS,
              opened,
              heard: sound.heard,
            }),
          );
      }
      console.log(`${name}: ${(frame / FPS).toFixed(1)} s, ${shots} frames`);
      await context.close();
    });
