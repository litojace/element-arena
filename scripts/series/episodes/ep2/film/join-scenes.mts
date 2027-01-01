/**
 * Joins the film from its scenes at full size: a locked one is the vault's
 * video as it is, any other the frames of the work folder.
 *   npx tsx scripts/series/episodes/ep2/film/join-scenes.mts <out.mp4> <sound.wav> <vault> <work folder> [first scene] [last scene]
 * With scenes said, only those, with their stretch of the sound.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { FPS } from "../../../engine/scene";
import { ROOT } from "../../../page";
import { lockFaults } from "../../../scene-locks";
import { hasPictures } from "../../../video-frames";
import { scenes } from "../plan/scenes";
import { countOf, frameList, isThere } from "./frame-files";
import { locksIn, planOf } from "./scene-lock";
import { sceneVideo } from "./scene-video";

const [out, sound, vault, folder, first = "1", last] = process.argv.slice(2);
if (!folder) throw new Error("Say the video, sound, vault and work folder");
const work = resolve(folder),
  asked = scenes().slice(Number(first) - 1, last ? Number(last) : undefined),
  locks = locksIn(ROOT),
  parts = mkdtempSync(join(tmpdir(), "join-scenes-"));
let locked = 0;
const videos = asked.map((scene) => {
  const lock = locks.find((it) => it.scene === scene.number);
  if (lock) {
    const faults = lockFaults(lock, resolve(vault), planOf(scene));
    if (faults.length) throw new Error(faults.join("\n"));
    locked++;
    const file = resolve(vault, lock.video),
      frames = countOf(scene.shots, FPS);
    hasPictures(file, frames);
    return { file, frames };
  }
  const missing = scene.shots.find((it) => !isThere(work, it, FPS));
  if (missing)
    throw new Error(`Scene ${scene.number}: shot ${missing.number} is missing`);
  const file = join(parts, `scene-${scene.number}.mp4`),
    frames = countOf(scene.shots, FPS);
  sceneVideo(
    frameList(scene.shots.map((shot) => ({ shot, work, fps: FPS }))),
    frames,
    file,
  );
  return { file, frames };
});
const list = join(parts, "scenes.txt");
writeFileSync(
  list,
  videos
    .map(({ file, frames }) => `file '${file}'\nduration ${frames / FPS}`)
    .join("\n"),
);
const all = videos.reduce((sum, it) => sum + it.frames, 0);
execFileSync("ffmpeg", [
  ...["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list],
  ...[
    "-ss",
    String(asked[0].at),
    "-i",
    resolve(sound),
    "-c:v",
    "libx264",
    "-preset",
    "slow",
  ],
  ...["-tune", "animation", "-crf", "18", "-r", String(FPS)],
  ...["-frames:v", String(all)],
  ...["-c:a", "aac", "-b:a", "192k", "-shortest"],
  ...["-movflags", "+faststart", resolve(out)],
]);
rmSync(parts, { recursive: true });
hasPictures(resolve(out), all);
console.log(`${out}: ${videos.length} scenes, ${locked} of them locked`);
