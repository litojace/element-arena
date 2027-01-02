/**
 * Puts the words on the filmed shots and joins them, with the sound:
 *   npx tsx scripts/series/episodes/ep3/film/join-cut.mts <folder of film-clip.mts> <work folder> [--sound file.wav] [--scene n [--to m]] [shot…]
 * All the film if no scene and no shot is named (it stops if one isn't filmed
 * yet, or has another length than plan/cut.ts). The sound is the whole film's: a
 * scene, or those from n to m, takes its own stretch of it; shots named one by one have none. Frames with
 * words are in <work folder>/words; the film is <work folder>/cut.mp4.
 */
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { FPS } from "../../../engine/scene";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { CUT_SHOTS, cutShot, filmedAs, type CutShot } from "../plan/cut";
import { scenesFrom } from "../plan/scenes";
import { TO_VIDEO } from "../../../video-levels";
import type { openWords } from "./words-page";
import { wordsOn } from "./words";

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    sound: { type: "string" },
    scene: { type: "string" },
    to: { type: "string" },
  },
});
const [filmed, folder, ...asked] = positionals;
if (!filmed || !folder)
  throw new Error("Say the folder of the clips, and a work folder");
if (values.sound && asked.length)
  throw new Error("The sound is the whole film's: name no shots with it");
if (values.scene && asked.length)
  throw new Error("Say a scene or its shots, not both");
const scene = values.scene
  ? scenesFrom(Number(values.scene), Number(values.to ?? values.scene))
  : undefined;
const work = resolve(folder),
  shots = scene?.shots ?? (asked.length ? asked.map(cutShot) : CUT_SHOTS),
  framesOf = ({ name }: CutShot) => {
    const from = resolve(filmed, `shot-${filmedAs(name)}`);
    return existsSync(from)
      ? readdirSync(from)
          .sort()
          .map((it) => join(from, it))
      : [];
  };
const off = shots.flatMap((shot) => {
  const has = framesOf(shot).length,
    needs = Math.round(shot.lasts * FPS);
  return has === needs ? [] : [`shot ${shot.name}: ${has} of ${needs} frames`];
});
if (off.length) throw new Error(`Not all is filmed:\n${off.join("\n")}`);

type Opened = { words: Awaited<ReturnType<typeof openWords>> };
const files = await withServer(() =>
  withFilmPage(async (page) => {
    await page.evaluate(
      async ({ module, fonts }) => {
        const { openWords } = (await import(
          /* @vite-ignore */ module
        )) as typeof import("./words-page");
        (window as unknown as Opened).words = await openWords(fonts);
      },
      {
        module: moduleUrl("scripts/series/episodes/ep3/film/words-page.ts"),
        fonts: FONT_URLS,
      },
    );
    const all: string[] = [];
    for (const shot of shots) {
      const words = wordsOn(shot),
        to = join(work, "words", `shot-${shot.name}`);
      mkdirSync(to, { recursive: true });
      for (const [i, file] of framesOf(shot).entries()) {
        const t = i / FPS;
        if (!words.some((it) => t >= it.from && t < it.to)) {
          all.push(file);
          continue;
        }
        const url = `data:image/jpeg;base64,${readFileSync(file).toString("base64")}`,
          drawn = await page.evaluate(
            ({ url, t, words }) =>
              (window as unknown as Opened).words(url, t, words),
            { url, t, words },
          ),
          named = join(to, `${String(i).padStart(4, "0")}.jpg`);
        writeFileSync(named, Buffer.from(drawn.split(",")[1], "base64"));
        all.push(named);
      }
    }
    return all;
  }),
);
const list = join(work, "frames.txt"),
  film = join(work, "cut.mp4");
/** How many frames a film has. */
const framesIn = (file: string) =>
  Number(
    execFileSync(
      "ffprobe",
      [
        ...["-v", "error", "-select_streams", "v", "-of", "csv=p=0"],
        ...["-show_entries", "stream=nb_frames", file],
      ],
      { encoding: "utf8" },
    ).split(",")[0],
  );
writeFileSync(
  list,
  files.map((it) => `file '${it}'\nduration ${1 / FPS}`).join("\n"),
);
execFileSync("ffmpeg", [
  ...["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list],
  ...(values.sound ? ["-ss", String(scene?.at ?? 0), "-i", values.sound] : []),
  ...(values.sound && scene ? ["-t", String(scene.lasts)] : []),
  // (Each frame at its own number: from the list's rounded times the first one
  // comes twice, and the picture is a frame behind the sound.)
  ...["-vf", `setpts=N/${FPS}/TB,scale=720:-2,${TO_VIDEO}`],
  ...["-r", String(FPS), "-c:v", "libx264", "-crf", "21"],
  ...(values.sound ? ["-c:a", "aac", "-b:a", "160k"] : []),
  ...["-movflags", "+faststart", film],
]);
const joined = framesIn(film);
if (joined !== files.length)
  throw new Error(`${film}: ${joined} frames of ${files.length}`);
console.log(`${shots.length} shots, ${files.length} frames`);
