/**
 * Draws the moving cut, some shots or all of them, and joins it:
 *   npx tsx scripts/series/episodes/ep2/film/draw-cut.mts <work folder> [--fps 15] [--sound file.wav] [shot…]
 * Every shot's frames stay in <work folder>/shot-NN; shots that are named are
 * drawn again, and without any name those whose frames aren't all there. Then
 * all that is there of the film is <work folder>/cut.mp4.
 */
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { labelOf, numberFrom } from "../plan/shots";
import { theShot, timedShots, type TimedShot } from "../plan/timed";
import type { openShot } from "./film-page";

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    fps: { type: "string", default: "15" },
    sound: { type: "string" },
    pages: { type: "string", default: "3" },
  },
});
const [folder, ...asked] = positionals;
if (!folder) throw new Error("Say a work folder");
const work = resolve(folder),
  fps = Number(values.fps),
  shots = timedShots(),
  /** On the film's own clock, so that voices stay with their mouths. */
  framesOf = ({ at, lasts }: TimedShot) => {
    const first = Math.ceil(at * fps - 1e-6),
      end = Math.ceil((at + lasts) * fps - 1e-6);
    return Array.from({ length: end - first }, (_, i) => first + i);
  },
  folderOf = ({ number }: TimedShot) =>
    join(work, `shot-${labelOf(number).padStart(2, "0")}`),
  fileOf = (shot: TimedShot, frame: number) =>
    join(folderOf(shot), `${String(frame).padStart(5, "0")}.jpg`),
  isDrawn = (shot: TimedShot) =>
    framesOf(shot).every((frame) => existsSync(fileOf(shot, frame)));

const queue = asked.length
  ? asked.map((number) => theShot(numberFrom(number), shots))
  : shots.filter((shot) => !isDrawn(shot));
let wrong = 0;
type Opened = { shot: Awaited<ReturnType<typeof openShot>> };
/** No picture takes so long, in ms: a page that is this slow has hung. */
const HUNG = 90_000,
  TRIES = 3;
class Hung extends Error {}
const inTime = async <T,>(told: Promise<T>, what: string): Promise<T> => {
  let timer: NodeJS.Timeout | undefined;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Hung(what)), HUNG);
  });
  return Promise.race([told, late]).finally(() => clearTimeout(timer));
};
/** A page for each shot: one that went on through them all would fill up. A
 *  shot whose page hangs is drawn again on a new one. */
async function film() {
  for (let shot = queue.shift(); shot; shot = queue.shift())
    for (let tries = 1; ; tries++)
      try {
        await filmShot(shot);
        break;
      } catch (e) {
        if (!(e instanceof Hung) || tries === TRIES) throw e;
        console.log(`shot ${labelOf(shot.number)} hung at ${e.message}: again`);
      }
}
const filmShot = (shot: TimedShot) =>
  withFilmPage(async (page) => {
    const started = Date.now(),
      { number, at } = shot;
    rmSync(folderOf(shot), { recursive: true, force: true });
    mkdirSync(folderOf(shot), { recursive: true });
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
    for (const frame of framesOf(shot)) {
      const t = Math.max(0, frame / fps - at),
        drawn = await inTime(
          page.evaluate((t) => (window as unknown as Opened).shot.frame(t), t),
          `${t.toFixed(2)} s`,
        );
      writeFileSync(
        fileOf(shot, frame),
        Buffer.from(drawn.url.split(",")[1], "base64"),
      );
      for (const it of drawn.faults)
        if (!faults.has(it)) faults.set(it, t.toFixed(2));
    }
    wrong += faults.size;
    for (const [it, t] of faults)
      console.log(`WRONG shot ${labelOf(number)} at ${t} s: ${it}`);
    const took = ((Date.now() - started) / 1000).toFixed(0);
    console.log(
      `shot ${labelOf(number)}: ${framesOf(shot).length} frames, ${took} s`,
    );
  });
if (queue.length)
  await withServer(() =>
    Promise.all(Array.from({ length: Number(values.pages) }, film)),
  );

const there = shots.filter(isDrawn),
  list = join(work, "frames.txt");
writeFileSync(
  list,
  there
    .flatMap((shot) => readdirSync(folderOf(shot)).map((it) => [shot, it]))
    .map(
      ([shot, it]) =>
        `file '${join(folderOf(shot as TimedShot), it as string)}'\nduration ${1 / fps}`,
    )
    .join("\n"),
);
/** Only a whole film has its sound. */
const heard = values.sound && there.length === shots.length;
execFileSync("ffmpeg", [
  ...["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list],
  ...(heard ? ["-i", values.sound!] : []),
  ...["-vf", "scale=720:-2:in_range=full:out_range=tv,format=yuv420p"],
  ...["-r", String(fps), "-c:v", "libx264", "-crf", "21"],
  ...(heard ? ["-c:a", "aac", "-b:a", "160k"] : []),
  ...["-movflags", "+faststart", join(work, "cut.mp4")],
]);
console.log(`${there.length} of ${shots.length} shots, ${wrong} wrong`);
if (wrong) process.exitCode = 1;
