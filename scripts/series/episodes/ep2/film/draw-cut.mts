/**
 * Draws the moving cut, some shots or all of them, and joins it:
 *   npx tsx scripts/series/episodes/ep2/film/draw-cut.mts <work folder> [--fps 15] [--sound file.wav] [--span a-b] [shot…]
 * or with --scene N the shots of one scene (plan/scenes.ts). Every shot's
 * frames stay in <work folder>/shot-NN; shots that are named are drawn again,
 * and of a scene or the whole film those that aren't all there or that other
 * code drew. A locked scene (locked-scenes.json) is never drawn, but
 * for the shots its lock names as `opened`. Then all that
 * is there of the film is <work folder>/cut.mp4. For a try, `--span a-b` draws
 * only those seconds of each shot, joined to nothing.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { openStamps } from "../../../frame-stamps";
import { FONT_URLS } from "../../../open-film";
import { keepsShot } from "../../../scene-locks";
import { againIfHung, inTime, tidied } from "../../../hung-pages";
import { moduleUrl, ROOT, withFilmPage, withServer } from "../../../page";
import { sceneOf, theScene } from "../plan/scenes";
import { labelOf, numberFrom } from "../plan/shots";
import { theShot, timedShots, type TimedShot } from "../plan/timed";
import type { openShot } from "./film-page";
import {
  folderOf,
  frameFile,
  frameList,
  framesOf,
  isThere,
} from "./frame-files";
import { filmStamp } from "./film-stamp";
import { locksIn } from "./scene-lock";
import { eachOnce } from "./scene-video";

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    fps: { type: "string", default: "15" },
    sound: { type: "string" },
    scene: { type: "string" },
    pages: { type: "string", default: "3" },
    span: { type: "string", default: "" },
  },
});
const [folder, ...asked] = positionals;
if (!folder) throw new Error("Say a work folder");
const work = resolve(folder),
  fps = Number(values.fps),
  shots = timedShots(),
  code = filmStamp(ROOT, fps),
  stamps = openStamps(work),
  isDrawn = (shot: TimedShot) =>
    isThere(work, shot, fps) &&
    framesOf(shot, fps).every((it) => stamps.isBy(it, code));
/** The frames asked for: all of a shot, or those in `--span`. */
const [spanFrom = 0, spanTo = Infinity] = values.span
  .split("-")
  .filter(Boolean)
  .map(Number);
const drawnOf = (shot: TimedShot) =>
  framesOf(shot, fps).filter((frame) => {
    const t = frame / fps - shot.at;
    return t >= spanFrom - 0.001 && t <= spanTo + 0.001;
  });
const locks = locksIn(ROOT),
  isLocked = ({ number }: TimedShot) =>
    keepsShot(locks, sceneOf(number).number, number);

/** What is to be drawn. */
function askedFor() {
  if (asked.length) {
    const named = asked.map((it) => theShot(numberFrom(it), shots)),
      kept = named.find(isLocked);
    if (kept)
      throw new Error(`Shot ${labelOf(kept.number)} is in a locked scene`);
    return named;
  }
  const from = values.scene ? theScene(Number(values.scene)).shots : shots;
  return from.filter((shot) => !isLocked(shot) && !isDrawn(shot));
}
const queue = askedFor();
let wrong = 0;
type Opened = { shot: Awaited<ReturnType<typeof openShot>> };
/** A page for each shot: one that went on through them all would fill up. A
 *  shot whose page hangs is drawn again on a new one. */
async function film() {
  for (let shot = queue.shift(); shot; shot = queue.shift()) {
    const now = shot;
    await againIfHung(`shot ${labelOf(now.number)}`, () => filmShot(now));
  }
}
const filmShot = (shot: TimedShot) =>
  withFilmPage(async (page) => {
    const started = Date.now(),
      { number, at } = shot;
    rmSync(folderOf(work, shot), { recursive: true, force: true });
    mkdirSync(folderOf(work, shot), { recursive: true });
    await page.evaluate(
      async ({ module, fonts, number }) => {
        const { openShot } = (await import(
          /* @vite-ignore */ module
        )) as typeof import("./film-page");
        (window as unknown as Opened).shot = await openShot(fonts, number);
      },
      {
        module: moduleUrl("scripts/series/episodes/ep2/film/film-page.ts"),
        fonts: FONT_URLS,
        number,
      },
    );
    const faults = new Map<string, string>();
    for (const frame of drawnOf(shot)) {
      const t = Math.max(0, frame / fps - at),
        drawn = await inTime(
          tidied(
            page,
            page.evaluate(
              (t) => (window as unknown as Opened).shot.frame(t),
              t,
            ),
          ),
          `${t.toFixed(2)} s`,
        );
      writeFileSync(
        frameFile(work, shot, frame),
        Buffer.from(drawn.url.split(",")[1], "base64"),
      );
      stamps.mark(frame, code);
      for (const it of drawn.faults)
        if (!faults.has(it)) faults.set(it, t.toFixed(2));
    }
    stamps.save();
    wrong += faults.size;
    for (const [it, t] of faults)
      console.log(`WRONG shot ${labelOf(number)} at ${t} s: ${it}`);
    const took = ((Date.now() - started) / 1000).toFixed(0);
    console.log(
      `shot ${labelOf(number)}: ${drawnOf(shot).length} frames, ${took} s`,
    );
  });
if (queue.length)
  await withServer(() =>
    Promise.all(Array.from({ length: Number(values.pages) }, film)),
  );

const there = shots.filter((shot) => isThere(work, shot, fps)),
  list = join(work, "frames.txt");
writeFileSync(list, frameList(there.map((shot) => ({ shot, work, fps }))));
/** Only a whole film has its sound. */
const heard = values.sound && there.length === shots.length;
if (there.length)
  execFileSync("ffmpeg", [
    ...["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list],
    ...(heard ? ["-i", values.sound!] : []),
    ...[
      "-vf",
      `scale=720:-2:in_range=full:out_range=tv,format=yuv420p,${eachOnce(fps)}`,
    ],
    ...["-r", String(fps), "-c:v", "libx264", "-crf", "21"],
    ...(heard ? ["-c:a", "aac", "-b:a", "160k"] : []),
    ...["-movflags", "+faststart", join(work, "cut.mp4")],
  ]);
console.log(`${there.length} of ${shots.length} shots, ${wrong} wrong`);
if (wrong) process.exitCode = 1;
