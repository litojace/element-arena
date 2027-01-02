/**
 * A comic panel as the game shows it, with today's backdrop and with new
 * pictures in its place. The game's own files stay as they are: the page is
 * handed the pictures of PAINTED instead, name for name.
 *
 *   OUT=/tmp/look npx playwright test \
 *     --config scripts/comic-blender/look/playwright.config.ts --trace off
 *
 * Options: PAINTED=<folder of new pictures> (without it, only today's);
 * MOMENTS=ch1.planA:3.4,ch1.opening:2 (a comic and the seconds into it), or
 * ch1.planA@echoes:3.4 (turned to that page at once, the seconds into it);
 * SIZES=844x390,667x375; SPEAK=en,vi,es,ja,ko,zh-Hans; WHICH=new leaves today's out; FILM=6.5 also films
 * that many seconds of the first moment's comic from its start; FFMPEG=<path>.
 */
import { test, type Browser, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import {
  call,
  FPS,
  openAsAPhone,
  openStepped,
  step,
  turnTo,
} from "../../comic-clip/stepped";

const OUT = resolve(process.env.OUT ?? "test-results/comic-blender-look");
const PAINTED = process.env.PAINTED && resolve(process.env.PAINTED);
const FILM = Number(process.env.FILM ?? 0);
const FFMPEG = process.env.FFMPEG ?? "ffmpeg";
/** Each comic with the seconds to stop at: all of one comic's in one play. */
const MOMENTS = new Map<string, number[]>();
for (const m of (process.env.MOMENTS ?? "ch1.planA:3.4").split(",")) {
  const [comic, seconds] = m.split(":");
  MOMENTS.set(comic, [...(MOMENTS.get(comic) ?? []), Number(seconds)]);
}
const SPEAK = (process.env.SPEAK ?? "en").split(",");
const SIZES = (process.env.SIZES ?? "844x390,667x375").split(",").map((s) => {
  const [width, height] = s.split("x").map(Number);
  return { width, height };
});

const WHICH = (["today", "new"] as const).filter(
  (which) =>
    (PAINTED || which === "today") &&
    (process.env.WHICH ?? "today,new").split(",").includes(which),
);

/** Hands the page every picture PAINTED has under a name the game asks for. */
async function dressAnew(page: Page, painted: string) {
  await page.route(/\/scenery\/painted\/[\w-]+\.webp/, (route) => {
    const name = /painted\/([\w-]+\.webp)/.exec(route.request().url())![1];
    const file = join(painted, name);
    // (Vite also asks for each picture as a module that holds its address.)
    return route.request().resourceType() === "image" && existsSync(file)
      ? route.fulfill({ path: file, contentType: "image/webp" })
      : route.continue();
  });
}

/** Where the story waits for the player's reply, the first one is given. */
const reply = (page: Page) =>
  page.evaluate(() => {
    const replies = [...document.querySelectorAll<HTMLElement>(".sc-reply")];
    // Laid out isn't shown: they fade in once their page has played.
    const shown = replies.filter((b) =>
      b.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
    );
    if (shown.length && !shown.some((b) => b.dataset.picked)) {
      shown[0].dataset.picked = "yes";
      shown[0].click();
    }
  });

/** A play's pictures as a film. */
function film(frames: string, to: string) {
  execFileSync(FFMPEG, [
    ...["-y", "-loglevel", "error", "-framerate", String(FPS)],
    ...["-i", join(frames, "%04d.jpg"), "-c:v", "libx264"],
    ...["-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart"],
    to,
  ]);
}

interface Look {
  comic: string;
  moments: number[];
  width: number;
  height: number;
  which: (typeof WHICH)[number];
  lang: string;
}

/** Plays one comic frame by frame and takes its picture at each moment. */
async function look(browser: Browser, l: Look, filmed: boolean) {
  const { context, page } = await openAsAPhone(browser, {
    size: { width: l.width, height: l.height },
    lang: l.lang,
    scale: 2,
  });
  if (l.which === "new" && PAINTED) await dressAnew(page, PAINTED);
  const [comic, pageId] = l.comic.split("@");
  await openStepped(page, comic);
  if (pageId) await turnTo(page, pageId);
  mkdirSync(OUT, { recursive: true });
  const tongue = l.lang === "en" ? "" : `-${l.lang}`;
  const name = (seconds: number) =>
    join(
      OUT,
      `${l.comic}-${seconds}s-${l.width}x${l.height}${tongue}-${l.which}`,
    );
  const at = new Map(l.moments.map((s) => [Math.round(s * FPS), s]));
  const frames = filmed ? mkdtempSync(join(tmpdir(), "comic-panel-")) : "";
  const last = Math.max(...at.keys(), filmed ? Math.round(FILM * FPS) : 0);
  for (let frame = 0; frame <= last; frame++) {
    await call(page, "stepAnimations", 0);
    if (filmed)
      await page.screenshot({
        path: join(frames, `${String(frame).padStart(4, "0")}.jpg`),
        type: "jpeg",
        quality: 92,
        animations: "allow",
      });
    const seconds = at.get(frame);
    if (seconds !== undefined)
      await page.screenshot({
        path: `${name(seconds)}.png`,
        animations: "allow",
      });
    await step(page, frame);
    await reply(page);
  }
  if (filmed) film(frames, `${name(l.moments[0])}.mp4`);
  await context.close();
}

for (const { width, height } of SIZES)
  for (const lang of SPEAK)
    for (const which of WHICH)
      for (const [i, [comic, moments]] of [...MOMENTS].entries())
        test(`${comic} at ${moments.join(", ")} s, ${which}, ${lang}, ${width}x${height}`, ({
          browser,
        }) =>
          look(
            browser,
            { comic, moments, width, height, which, lang },
            FILM > 0 && i === 0,
          ));
