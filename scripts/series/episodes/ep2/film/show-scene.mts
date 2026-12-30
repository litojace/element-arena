/**
 * Makes the video of a scene that is shown for a yes: its frames at full size,
 * in the vault, and beside it which code and plan it is of. After the yes
 * lock-scene.mts locks that very file.
 *   npx tsx scripts/series/episodes/ep2/film/show-scene.mts <scene> <work folder> <vault>
 * The vault is a checkout of the branch the locked videos are kept on.
 */
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";
import { FPS } from "../../../engine/scene";
import { openStamps } from "../../../frame-stamps";
import { ROOT } from "../../../page";
import { writeShown } from "../../../scene-locks";
import { theScene } from "../plan/scenes";
import { labelOf } from "../plan/shots";
import { countOf, frameList, framesOf, isThere } from "./frame-files";
import { filmStamp } from "./film-stamp";
import { planOf } from "./scene-lock";
import { sceneVideo } from "./scene-video";

const [number, folder, vault] = process.argv.slice(2);
if (!vault) throw new Error("Say the scene, work folder and vault");
const scene = theScene(Number(number)),
  work = resolve(folder),
  git = (...asked: string[]) =>
    execFileSync("git", asked, { cwd: ROOT, encoding: "utf8" }).trim();
if (git("status", "--porcelain", "scripts/series"))
  throw new Error("Commit the code first: the scene names it");
const code = filmStamp(ROOT, FPS),
  stamps = openStamps(work);
for (const shot of scene.shots) {
  const label = labelOf(shot.number);
  if (!isThere(work, shot, FPS))
    throw new Error(`Shot ${label} is not whole in ${work}`);
  if (framesOf(shot, FPS).some((it) => !stamps.isBy(it, code)))
    throw new Error(`Shot ${label} was filmed by other code: film it again`);
}
const frames = countOf(scene.shots, FPS),
  video = `scene-${String(scene.number).padStart(2, "0")}.mp4`;
sceneVideo(
  frameList(scene.shots.map((shot) => ({ shot, work, fps: FPS }))),
  frames,
  resolve(vault, video),
);
writeShown(resolve(vault), {
  ...{ scene: scene.number, commit: git("rev-parse", "HEAD") },
  ...{ video, frames, plan: planOf(scene) },
});
console.log(`Scene ${scene.number}, "${scene.name}", to be shown: ${video}`);
