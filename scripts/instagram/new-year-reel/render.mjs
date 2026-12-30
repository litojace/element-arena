// Film it: every frame painted by the page (page/film.ts) on a stepped
// clock, by several browsers at once, then encoded under the song.
//
//   node scripts/instagram/new-year-reel/render.mjs <out folder> [song.wav]
//
// Checks on the way: STRIP="0,0.1,0.2" [BOX=x,y,w,h] [SCALE=.5] [ACROSS=6]
// writes strip.jpg instead; AT=10.9 writes one frame, at.jpg.
// OPENING=1 writes only the moments before the film's 0 (runup.mp4, every frame
// a picture of its own), for the opening the 2.0 Reels' opening.ts lays over it.
// TIKTOK=<frame> writes only the frames from that one on, of the cut without
// the store's lines (no PLAY FREE, badge or credit): lay them over the approved
// film's own frames and encode with its sound.
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { createServer } from "vite";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const OUT = resolve(process.argv[2] ?? "new-year-reel");
const SONG = process.argv[3];
/** Browsers painting at once: one a core. */
const HANDS = 4;
const { FPS, LENGTH, OPENS, SONG_FROM } = await (async () => {
  const server = await createServer({
    configFile: join(HERE, "vite.config.ts"),
    server: { middlewareMode: true, ws: false },
  });
  const story = await server.ssrLoadModule(join(HERE, "story.ts"));
  await server.close();
  return story;
})();

const vite = await createServer({
  configFile: join(HERE, "vite.config.ts"),
  server: { port: Number(process.env.PORT ?? 4188), ws: false },
});
await vite.listen();
const browsers = [];
async function open() {
  const browser = await chromium.launch({
    executablePath: process.env.PW_CHROMIUM ?? "/opt/pw-browsers/chromium",
  });
  browsers.push(browser);
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.error(`page: ${e.message}`));
  await page.goto(vite.resolvedUrls.local[0]);
  return (name, arg) =>
    page
      .evaluate(
        async ([name, arg]) => (await import("/film.ts"))[name](arg),
        [name, arg],
      )
      .then((url) => Buffer.from(url.split(",")[1], "base64"));
}
const list = (text) => text.split(",").map(Number);
mkdirSync(OUT, { recursive: true });
try {
  if (process.env.OPENING) {
    const runup = join(OUT, "runup");
    rmSync(runup, { recursive: true, force: true });
    mkdirSync(runup, { recursive: true });
    const count = Math.round(OPENS * FPS);
    let next = 0;
    await Promise.all(
      Array.from({ length: HANDS }, async () => {
        const call = await open();
        for (let i = next++; i < count; i = next++)
          writeFileSync(
            join(runup, `${String(i).padStart(3, "0")}.jpg`),
            await call("frame", (i - count) / FPS),
          );
      }),
    );
    execFileSync("ffmpeg", [
      ...["-y", "-loglevel", "error", "-framerate", String(FPS)],
      ...["-i", join(runup, "%03d.jpg"), "-c", "copy"],
      join(OUT, "runup.mp4"),
    ]);
  } else if (process.env.AT) {
    const call = await open();
    const what = process.env.STORY
      ? "story"
      : process.env.COVER
        ? "cover"
        : "frame";
    writeFileSync(
      join(OUT, process.env.STORY ? "new-year-story.jpg" : "at.jpg"),
      await call(what, +process.env.AT),
    );
  } else if (process.env.STRIP) {
    const call = await open();
    writeFileSync(
      join(OUT, process.env.NAME ?? "strip.jpg"),
      await call("strip", {
        times: list(process.env.STRIP),
        across: Number(process.env.ACROSS ?? 6),
        scale: Number(process.env.SCALE ?? 0.3),
        box: process.env.BOX && list(process.env.BOX),
      }),
    );
  } else {
    const frames = join(OUT, "frames");
    rmSync(frames, { recursive: true, force: true });
    mkdirSync(frames);
    const all = Math.round(FPS * LENGTH);
    // TIKTOK=<frame>: TikTok's cut, from the frame where it first differs.
    let next = Number(process.env.TIKTOK ?? 0);
    const what = process.env.TIKTOK ? "clean" : "frame";
    await Promise.all(
      Array.from({ length: HANDS }, async () => {
        const call = await open();
        for (let i = next++; i < all; i = next++)
          writeFileSync(
            join(frames, `${String(i).padStart(4, "0")}.jpg`),
            await call(what, i / FPS),
          );
      }),
    );
    // Its earlier frames are the approved film's: put together by hand.
    if (process.env.TIKTOK) process.exit(0);
    const sound = SONG
      ? [
          ...["-ss", String(SONG_FROM), "-t", String(LENGTH), "-i", SONG],
          "-af",
          `afade=t=in:d=0.04,afade=t=out:st=${LENGTH - 1.1}:d=1.05,loudnorm=I=-14:TP=-1.5:LRA=11`,
          ...["-c:a", "aac", "-b:a", "192k", "-ar", "48000"],
        ]
      : [];
    execFileSync("ffmpeg", [
      ...["-y", "-loglevel", "error", "-framerate", String(FPS)],
      ...["-i", join(frames, "%04d.jpg"), ...sound],
      ...["-c:v", "libx264", "-preset", "medium", "-crf", "17"],
      ...["-pix_fmt", "yuv420p", "-t", String(LENGTH)],
      ...["-movflags", "+faststart", join(OUT, "new-year-reel.mp4")],
    ]);
    execFileSync("cp", [
      join(frames, `${String(all - 1).padStart(4, "0")}.jpg`),
      join(OUT, "new-year-reel-cover.jpg"),
    ]);
  }
} finally {
  await Promise.all(browsers.map((b) => b.close()));
  await vite.close();
}
